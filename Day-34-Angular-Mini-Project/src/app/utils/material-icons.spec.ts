import { TestBed } from '@angular/core/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import {
  EDUMANAGE_ICON_NAMES,
  provideEduManageIcons,
  registerEduManageIcons,
} from './material-icons';

describe('EduManage local SVG icon registry', () => {
  it('registers all local SVG icons via provideEduManageIcons without network requests', async () => {
    TestBed.configureTestingModule({
      providers: [provideEduManageIcons()],
    });
    const registry = TestBed.inject(MatIconRegistry);

    for (const name of EDUMANAGE_ICON_NAMES) {
      const svg = await firstValueFrom(registry.getNamedSvgIcon(name));
      expect(svg.tagName.toLowerCase()).toBe('svg');
    }
  });

  it('registers icons idempotently per MatIconRegistry instance using WeakSet', () => {
    TestBed.configureTestingModule({});
    const registry = TestBed.inject(MatIconRegistry);
    const spy = vi.spyOn(registry, 'addSvgIconLiteral');

    TestBed.runInInjectionContext(() => {
      registerEduManageIcons();
      registerEduManageIcons();
    });

    expect(spy).toHaveBeenCalledTimes(EDUMANAGE_ICON_NAMES.length);
  });
});
