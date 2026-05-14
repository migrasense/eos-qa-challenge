import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusBadge',
  standalone: true,
})
export class StatusBadgePipe implements PipeTransform {
  transform(status: string): string {
    switch (status) {
      case 'Active':
      case 'On Hold':
        return 'badge badge--active';
      case 'Planned':
        return 'badge badge--planned';
      case 'Complete':
        return 'badge badge--complete';
      default:
        return 'badge badge--default';
    }
  }
}
