import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import NavIcon from '@/components/ui/NavIcon.vue';

describe('NavIcon', () => {
  it('renders the dev Lucide monitor icon', () => {
    const wrapper = mount(NavIcon, { props: { name: 'monitor' } });

    expect(wrapper.find('rect').attributes()).toMatchObject({
      x: '2',
      y: '3',
      width: '20',
      height: '14',
      rx: '2',
    });
    expect(wrapper.findAll('path')).toHaveLength(2);
    expect(wrapper.find('svg').attributes('stroke-width')).toBe('2');
  });

  it('renders the dev Lucide play triangle', () => {
    const wrapper = mount(NavIcon, { props: { name: 'play' } });

    expect(wrapper.find('path').attributes('d')).toBe('m6 3 14 9-14 9V3z');
  });
});
