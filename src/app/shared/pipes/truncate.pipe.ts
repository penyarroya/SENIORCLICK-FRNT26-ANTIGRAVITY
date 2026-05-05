// // truncate.pipe.ts
// import { Pipe, PipeTransform } from '@angular/core';

// @Pipe({
//   name: 'truncate',
//   standalone: true
// })
// export class TruncatePipe implements PipeTransform {
//   transform(value: string, limit: number = 20): string {
//     if (!value) return '';
//     return value.length > limit ? value.substring(0, limit) + '...' : value;
//   }
// }

// truncate.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
  standalone: true
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit: number = 20): string {
    if (!value) return '';
    return value.length > limit ? value.substring(0, limit) + '...' : value;
  }
}