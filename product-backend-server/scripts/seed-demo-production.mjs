/**
 * Optional demo data generator for the dashboard screens.
 *
 * The default seed deliberately ships no production events (every KPI must come
 * from a real operator action). Running this script fills the last seven days
 * with deterministic sample events so the Andon / OEE dashboards can be viewed
 * locally. It only touches rows marked `DEMO ...` and OEE records in the same
 * date window, so re-running it is safe.
 *
 * Usage: npm run db:demo
 */
import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://andon:andon@localhost:5432/andon_oee';

const pool = new Pool({ connectionString: DATABASE_URL, ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined });

const DAYS = 7;

function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function at(day, hour, minute) {
  const value = new Date(day);
  value.setUTCHours(hour, minute, 0, 0);
  return value.toISOString();
}

async function main() {
  const client = await pool.connect();
  try {
    const { rows: setup } = await client.query(
      `SELECT wo.id AS work_order_id, wo.code AS work_order_code,
              wo.machine_id, m.code AS machine_code,
              wo.item_id, wo.shift_id, i.standard_cycle_time,
              (SELECT id FROM users WHERE role_id = (SELECT id FROM roles WHERE code = 'OPERATOR') AND is_active LIMIT 1) AS user_id
         FROM work_orders wo
         JOIN machines m ON m.id = wo.machine_id
         JOIN items i ON i.id = wo.item_id
        WHERE wo.status IN ('APPROVED', 'RUNNING')
        ORDER BY m.code`,
    );
    if (setup.length === 0) throw new Error('Run `npm run db:seed` first.');

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const days = Array.from({ length: DAYS }, (_, index) => {
      const value = new Date(today);
      value.setUTCDate(value.getUTCDate() - (DAYS - 1 - index));
      return value;
    });

    await client.query('BEGIN');
    await client.query(`DELETE FROM production_logs WHERE remarks LIKE 'DEMO %'`);
    await client.query(`DELETE FROM downtime_logs WHERE remarks LIKE 'DEMO %'`);
    await client.query(
      `DELETE FROM oee_records WHERE period_date >= $1 AND period_date <= $2`,
      [isoDate(days[0]), isoDate(days[DAYS - 1])],
    );

    let shots = 0;
    for (const [dayIndex, day] of days.entries()) {
      for (const [machineIndex, workOrder] of setup.entries()) {
        const random = seeded(dayIndex * 101 + machineIndex * 17 + 7);
        const ideal = Number(workOrder.standard_cycle_time) || 10;
        const total = 1750 + Math.floor(random() * 350);
        const ngCount = 35 + Math.floor(random() * 45);
        const context = {
          machineId: workOrder.machine_id,
          workOrderId: workOrder.work_order_id,
          itemId: workOrder.item_id,
          shiftId: workOrder.shift_id,
          userId: workOrder.user_id,
        };

        await client.query(
          `INSERT INTO production_logs
             (event_type, machine_id, work_order_id, item_id, shift_id, user_id, source, occurred_at, remarks)
           VALUES ('START_SHIFT', $1, $2, $3, $4, $5, 'API', $6, 'DEMO start')`,
          [context.machineId, context.workOrderId, context.itemId, context.shiftId, context.userId, at(day, 6, 2)],
        );

        const downIntervals = [];
        for (const [index, reason] of ['ABNORMALITY', 'SETUP'].entries()) {
          const start = new Date(day);
          start.setUTCHours(8 + index * 2, Math.floor(random() * 40), 0, 0);
          const durationSeconds = (10 + Math.floor(random() * (reason === 'SETUP' ? 18 : 25))) * 60;
          const abnormality =
            reason === 'ABNORMALITY'
              ? (await client.query(`SELECT id FROM abnormalities WHERE is_active ORDER BY code LIMIT 1`)).rows[0]?.id ?? null
              : null;
          const downtime = await client.query(
            `INSERT INTO downtime_logs
               (machine_id, work_order_id, abnormality_id, shift_id, user_id, reason_type,
                category, start_time, end_time, duration_seconds, remarks)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             RETURNING id`,
            [
              context.machineId, context.workOrderId, abnormality, context.shiftId, context.userId,
              reason, reason === 'ABNORMALITY' ? 'MECHANICAL' : 'CHANGEOVER',
              start.toISOString(), new Date(start.getTime() + durationSeconds * 1000).toISOString(),
              durationSeconds, `DEMO ${reason.toLowerCase()}`,
            ],
          );
          const downtimeId = downtime.rows[0].id;
          downIntervals.push({ start, durationSeconds, reason });
          await client.query(
            `INSERT INTO production_logs
               (event_type, machine_id, work_order_id, item_id, shift_id, user_id,
                downtime_log_id, source, occurred_at, remarks)
             VALUES ($1, $2, $3, $4, $5, $6, $7, 'API', $8, $9)`,
            [reason, context.machineId, context.workOrderId, context.itemId, context.shiftId, context.userId,
              downtimeId, start.toISOString(), `DEMO ${reason.toLowerCase()}`],
          );
        }

        const defectIds = (await client.query(`SELECT id FROM defects WHERE is_active ORDER BY code`)).rows.map((row) => row.id);
        const windowStart = 6 * 3600 + 15 * 60;
        const windowEnd = 14 * 3600;
        for (let index = 0; index < total; index += 1) {
          const second = windowStart + Math.floor(((windowEnd - windowStart) * (index + random())) / total);
          const occurred = new Date(day.getTime() + second * 1000).toISOString();
          const isNg = index < ngCount;
          const cycle = Math.round((ideal + (random() - 0.45) * 1.4) * 1000) / 1000;
          await client.query(
            `INSERT INTO production_logs
               (event_type, result, quantity, machine_id, work_order_id, item_id, shift_id, user_id,
                defect_id, cycle_time_seconds, source, occurred_at, remarks)
             VALUES ($1, $2, 1, $3, $4, $5, $6, $7, $8, $9, 'API', $10, 'DEMO shot')`,
            [
              isNg ? 'NG' : 'PRODUCE', isNg ? 'NG' : 'OK',
              context.machineId, context.workOrderId, context.itemId, context.shiftId, context.userId,
              isNg ? defectIds[index % Math.max(1, defectIds.length)] ?? null : null,
              cycle, occurred,
            ],
          );
          shots += 1;
        }

        await client.query(
          `INSERT INTO production_logs
             (event_type, machine_id, work_order_id, item_id, shift_id, user_id, source, occurred_at, remarks)
           VALUES ('FINISH_SHIFT', $1, $2, $3, $4, $5, 'API', $6, 'DEMO finish')`,
          [context.machineId, context.workOrderId, context.itemId, context.shiftId, context.userId, at(day, 14, 1)],
        );

        const downtimeSeconds = downIntervals.reduce((sum, item) => sum + item.durationSeconds, 0);
        const planned = 480 * 60;
        const run = planned - downtimeSeconds;
        const availability = run / planned;
        const performance = Math.min(1, (total * ideal) / run);
        const quality = (total - ngCount) / total;
        await client.query(
          `INSERT INTO oee_records
             (granularity, period_date, machine_id, work_order_id, item_id, shift_id,
              planned_seconds, downtime_seconds, breakdown_seconds, changeover_seconds, break_seconds,
              run_seconds, ideal_cycle_time_seconds, ideal_output, total_output, ok_count, ng_count,
              availability, performance, quality, oee, breakdown)
           VALUES ('DAY', $1, $2, $3, $4, $5, $6, $7, $8, $9, 0, $10, $11, $12, $13, $14, $15,
                   $16, $17, $18, $19, $20::jsonb)`,
          [
            isoDate(day), context.machineId, context.workOrderId, context.itemId, context.shiftId,
            planned, downtimeSeconds, downtimeSeconds / 2, downtimeSeconds / 2, run,
            ideal, total * ideal, total, total - ngCount, ngCount,
            availability, performance, quality, availability * performance * quality,
            JSON.stringify({ ABNORMALITY: downtimeSeconds / 2, SETUP: downtimeSeconds / 2 }),
          ],
        );
      }
    }
    await client.query('COMMIT');
    console.log(`Inserted ${shots} demo shots for ${DAYS} days across ${setup.length} machines.`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
