import { Routes } from '@angular/router';
import { FormListComponent } from './pages/form-list/form-list';
import { FormDesignerComponent } from './pages/form-designer/form-designer';
import { FormRuntimeComponent } from './pages/form-runtime/form-runtime';
import { SubmissionsComponent } from './pages/submissions/submissions';

export const routes: Routes = [
  { path: '', component: FormListComponent },
  { path: 'designer/:id', component: FormDesignerComponent },
  { path: 'forms/:id/fill', component: FormRuntimeComponent },
  { path: 'forms/:id/submissions', component: SubmissionsComponent },
  { path: 'forms/:id/submissions/:submissionId/edit', component: FormRuntimeComponent },
  { path: '**', redirectTo: '' },
];
