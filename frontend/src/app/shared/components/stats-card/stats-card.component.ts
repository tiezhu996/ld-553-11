import { Component, Input } from '@angular/core';

@Component({ standalone: false,
  selector: 'app-stats-card',
  template: `<section class="stats" [class.danger]="tone === 'danger'"><p>{{ title }}</p><strong>{{ value }}</strong><small>{{ trend }}</small></section>`,
  styles: [`.stats{border:1px solid #d8e0d6;background:#fbfcf8;border-radius:8px;padding:18px}.stats p{margin:0 0 14px;color:#5f6f67;font-weight:700}.stats strong{font-size:30px;line-height:1}.stats small{display:block;margin-top:10px;color:#0e7c59}.stats.danger{border-color:#f0c2ba;background:#fdf5f2}.stats.danger strong,.stats.danger small{color:#b33b2e}`]
})
export class StatsCardComponent {
  @Input() title = '';
  @Input() value: string | number = '';
  @Input() trend = '实时';
  @Input() tone = '';
}
