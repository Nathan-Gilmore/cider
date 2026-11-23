import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TranslateLoader } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AppModule } from '../app/app.module';
import { LocalStorageService } from '../app/data-services/local-storage/local-storage.service';
import { ColorManagementService } from '../app/data-services/services/color-management.service';
import { ThemeService } from '../app/data-services/theme/theme.service';
import { THEMES } from '../app/shared/theme-registry';
import { provideEmptyAppDb } from './empty-app-db';

export function configureComponentTest() {
  TestBed.configureTestingModule({
    imports: [AppModule, NoopAnimationsModule],
    providers: [
      provideEmptyAppDb(),
      { provide: TranslateLoader, useValue: { getTranslation: () => of({}) } },
      { provide: ColorManagementService, useValue: { getAvailableProfiles: async () => [] } },
      { provide: LocalStorageService, useValue: {
        getLanguage: () => null,
        getDarkMode: () => false,
        getRecentProjectUrls: () => of([]),
        getExportConfig: () => undefined,
        setExportConfig: () => {},
        getPreviewSettings: () => undefined
      } },
      { provide: ThemeService, useFactory: () => ({
        currentTheme$: new BehaviorSubject(THEMES[0]),
        getAvailableThemes: () => THEMES,
        getCurrentTheme: () => THEMES[0],
        isDarkMode: () => THEMES[0].colorScheme === 'dark'
      }) }
    ]
  });
  return TestBed.compileComponents();
}
