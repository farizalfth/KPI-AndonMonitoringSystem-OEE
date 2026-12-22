import type { FieldConfig, FieldType } from '@/modules/masterdata/types';
import type { TableColumn } from '@/components/ui/table';

export interface PortalViewConfig {
  title: string;
  description: string;
  columns: TableColumn[];
  fields: FieldConfig[];
  defaultSortBy?: string;
  createLabel?: string;
}

type FieldDef = [key: string, label: string, type?: FieldType, required?: boolean];

function build(title: string, description: string, defs: FieldDef[], createLabel?: string): PortalViewConfig {
  return {
    title,
    description,
    createLabel: createLabel ?? `New ${title.replace(/s$/, '')}`,
    defaultSortBy: defs[0]?.[0],
    columns: defs.map(([key, label]) => ({ key, label })),
    fields: defs.map(([key, label, type = 'text', required = false]) => ({ key, label, type, required })),
  };
}

export const PORTAL_CONFIGS: Record<string, PortalViewConfig> = {
  departments: build('Department', 'Organization hierarchy from the portal master data.', [
    ['departmentName', 'Department Name', 'text', true],
    ['departmentEmail', 'Department Email'],
    ['departmentTelephone', 'Department Telephone'],
  ]),
  divisions: build('Division', 'Divisions grouped under each department.', [
    ['department', 'Department', 'text', true],
    ['divisionName', 'Division Name', 'text', true],
    ['email', 'Email'],
    ['telephone', 'Telephone'],
  ]),
  'plant-factories': build('Plant Factory', 'Plants and factory sites registered in the portal.', [
    ['factoryName', 'Factory Name', 'text', true],
    ['factoryAddress', 'Factory Address'],
    ['linksMap', 'Links Map'],
  ]),
  'area-lines': build('Area Line', 'Production lines and areas per factory.', [
    ['factoryName', 'Factory Name', 'text', true],
    ['areaName', 'Area Name', 'text', true],
  ]),
  employees: build('Employee', 'Employee directory from Employee + Role master data.', [
    ['fullname', 'Fullname', 'text', true],
    ['employeeNumber', 'Employee Number', 'text', true],
    ['department', 'Department'],
    ['division', 'Division'],
    ['factory', 'Factory'],
    ['areaLine', 'Area Line'],
    ['telephoneNumber', 'Telephone Number'],
    ['email', 'Email'],
    ['username', 'Username'],
    ['role', 'Role'],
  ]),
  'portal-roles': build('Role', 'Role master from the portal.', [
    ['roleName', 'Role Name', 'text', true],
    ['roleLevel', 'Role Level', 'number'],
  ]),
  'shift-details': build('Shift Detail', 'Start/end windows and categories per shift.', [
    ['shiftName', 'Shift Name', 'text', true],
    ['startTime', 'Start Time'],
    ['endTime', 'End Time'],
    ['shiftDetailCategory', 'Shift Detail Category'],
    ['description', 'Description'],
  ]),
  'shift-detail-categories': build('Shift Detail Category', 'Categories used by Shift Detail.', [
    ['name', 'Name', 'text', true],
  ]),
  'shift-numbers': build('Shift Number', 'Shift number references.', [
    ['name', 'Name', 'text', true],
  ]),
  'shift-types': build('Shift Type', 'Shift type references.', [
    ['name', 'Name', 'text', true],
  ]),
  'machine-categories': build('Machine Category', 'Machine category references.', [
    ['name', 'Name', 'text', true],
  ]),
  'calendar-workdays': build('Calendar Workday', 'Workday calendar per area and shift.', [
    ['date', 'Date', 'date', true],
    ['dateCategory', 'Date Category'],
    ['dateEventName', 'Date Event Name'],
    ['areaName', 'Area Name'],
    ['shiftName', 'Shift Name'],
  ]),
  suppliers: build('Supplier', 'Supplier master from the portal.', [
    ['supplierNumber', 'Supplier Number', 'text', true],
    ['supplierName', 'Supplier Name', 'text', true],
    ['supplierType', 'Supplier Type'],
    ['supplierAddress', 'Supplier Address'],
    ['supplierTelephone', 'Supplier Telephone'],
    ['supplierEmail', 'Supplier Email'],
  ]),
  customers: build('Customer', 'Customer master from the portal.', [
    ['customerNumber', 'Customer Number', 'text', true],
    ['customerName', 'Customer Name', 'text', true],
    ['customerAddress', 'Customer Address'],
    ['customerTelephone', 'Customer Telephone'],
    ['customerEmail', 'Customer Email'],
  ]),
  'material-categories': build('Material Category', 'Material category references.', [['name', 'Name', 'text', true]]),
  'defect-categories': build('Defect Category', 'Defect category references.', [['name', 'Name', 'text', true]]),
  'defect-area': build('Defect & Area', 'Defect codes mapped to modules and areas.', [
    ['moduleName', 'Module Name', 'text', true],
    ['areaName', 'Area Name', 'text', true],
    ['defectName', 'Defect Name', 'text', true],
    ['defectCategory', 'Defect Category'],
  ]),
  uoms: build('UOM', 'Unit of measure references.', [['name', 'Name', 'text', true]]),
  parts: build('Parts', 'Part master with supplier, customer and packaging attributes.', [
    ['partUnique', 'Part Unique'],
    ['partNumber', 'Part Number', 'text', true],
    ['partName', 'Part Name', 'text', true],
    ['partType', 'Part Type'],
    ['partCategory', 'Part Category'],
    ['supplier', 'Supplier'],
    ['customer', 'Customer'],
    ['uom', 'UOM'],
    ['leadTime', 'Lead Time', 'number'],
    ['price', 'Price', 'number'],
  ]),
  'material-production': build('Material Production', 'Material production codes and descriptions.', [
    ['materialNumber', 'Material Number', 'text', true],
    ['materialName', 'Material Name', 'text', true],
    ['materialType', 'Material Type'],
    ['materialCategory', 'Material Category'],
    ['uom', 'UOM'],
    ['supplier', 'Supplier'],
    ['leadTime', 'Lead Time', 'number'],
    ['price', 'Price', 'number'],
  ]),
  'part-materials': build('Part Materials', 'Resin and material usage per part.', [
    ['part', 'Part', 'text', true],
    ['partWeight', 'Part Weight', 'number'],
    ['partRunner', 'Part Runner', 'number'],
    ['partDango', 'Part Dango', 'number'],
    ['cycleTime', 'Cycle Time', 'number'],
    ['cavity', 'Cavity', 'number'],
    ['materialType', 'Material Type'],
    ['materialName', 'Material Name'],
    ['materialUsage', 'Material Usage', 'number'],
  ]),
  'part-weights': build('Standar Berat Part', 'Standard part weight configuration.', [
    ['part', 'Part', 'text', true],
    ['partWeight', 'Part Weight', 'number'],
    ['partRunner', 'Part Runner', 'number'],
    ['partDango', 'Part Dango', 'number'],
  ]),
  'mapping-mold': build('Mapping Mold', 'Mold and component mapping.', [
    ['moldNumber', 'Mold Number', 'text', true],
    ['moldName', 'Mold Name', 'text', true],
    ['category', 'Category'],
  ]),
  dandori: build('Production Setup (Dandori)', 'Standard Dandori setup times per area.', [
    ['areaName', 'Area Name', 'text', true],
    ['dandoriCategory', 'Dandori Category'],
    ['dandoriName', 'Dandori Name', 'text', true],
    ['standardMaxDandori', 'Standard Max. Dandori', 'number'],
  ]),
  'part-processes': build('Part Process', 'Process sequence for each part.', [
    ['part', 'Part', 'text', true],
    ['processName', 'Process Name', 'text', true],
    ['sequence', 'Sequence', 'number'],
  ]),
  'tank-materials': build('Tank Material', 'Tank material allocation.', [
    ['tankName', 'Tank Name', 'text', true],
    ['materialName', 'Material Name'],
    ['capacity', 'Capacity', 'number'],
  ]),
  'standard-packaging': build('Standard Packaging', 'Standard packaging quantities per part.', [
    ['part', 'Part', 'text', true],
    ['packagingType', 'Packaging Type'],
    ['qtyOuter', 'Qty Outer', 'number'],
    ['qtyInnerPerOuter', 'Qty Inner per Outer', 'number'],
    ['qtyPerKanbanPerOuter', 'Qty per Kanban per Outer', 'number'],
  ]),
  'box-iot-nodes': build('Box IoT Node', 'IoT node registry and pin configuration.', [
    ['nodeName', 'Node Name', 'text', true],
    ['areaName', 'Area Name'],
    ['status', 'Status'],
  ]),
  scales: build('Timbangan', 'Scale device registry.', [
    ['scaleName', 'Scale Name', 'text', true],
    ['areaName', 'Area Name'],
    ['status', 'Status'],
  ]),
  printers: build('Printer Label', 'Label printer registry.', [
    ['printerName', 'Printer Name', 'text', true],
    ['areaName', 'Area Name'],
    ['status', 'Status'],
  ]),
};
