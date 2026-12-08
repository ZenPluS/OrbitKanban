// Shared task formatting: pills, dates, effort, highlights and tags, plus the platform links opened in the browser.
import { Component } from '../core/Component.js';
import { ColumnSchema } from '../shared.js';

export class TaskPresenter extends Component {
  constructor(app) {
    super(app);
    this.formatDate = this.formatDate.bind(this);
  }
  #openPortal = this.app.notifier.action(async url => { this.state.lastOpenedLink = await this.workspaceApi.openLink(url); });
  pill(name, color, extra = '') { return `<span class="pill ${extra}" style="--pill:${this.esc(color)}"><i></i>${this.esc(name)}</span>`; }
  #dateFormatter; #dateFormatterLocale;
  formatDate(date) {
    if (!date) return this.t("Unscheduled");
    const currentLocale = this.locale();
    if (this.#dateFormatterLocale !== currentLocale) {
      this.#dateFormatter = new Intl.DateTimeFormat(currentLocale, { day: '2-digit', month: 'short', year: 'numeric' });
      this.#dateFormatterLocale = currentLocale;
    }
    return this.#dateFormatter.format(new Date(date + 'T12:00:00'));
  }
  effort(value) {
    const days = Math.floor(value / this.state.data.settings.hoursPerDay);
    const hours = Math.round((value - days * this.state.data.settings.hoursPerDay) * 100) / 100;
    return [days ? this.term("{0}d").replaceAll('{0}', days) : '', hours ? `${hours}h` : ''].filter(Boolean).join(' ') || '—';
  }
  visibleTasks() { return this.state.data.tasks.filter(t => !t.hidden); }
  highlightsOf = () => this.hasColumn('highlight') ? this.state.data.settings.highlights || [] : [];
  taskHighlights = task => {
    const ids = ColumnSchema.taskHighlightIds(task);
    return this.highlightsOf().filter(highlight => ids.includes(highlight.id));
  };
  highlightOf = task => this.taskHighlights(task)[0];
  // --mark-background is the wash behind the row: the tints of the highlights, then of the automatic status color, blend from left
  // to right, each solid in the middle of its share. styles.css draws it 1.5 times the visible width of the table, with a flat
  // quarter of that width beyond each side, so a point p% across the visible width sits at (25 + p) / 1.5 % of the image.
  highlightStyle(marks, status) {
    if (!marks.length) return '';
    const colors = marks.map(mark => mark.color);
    const tints = (status?.highlight ? [...colors, status.color] : colors).map(color => `color-mix(in srgb, ${color} 16%, transparent)`);
    const share = 100 / tints.length, blend = share * 0.3, at = position => `${+((25 + position) / 1.5).toFixed(3)}%`;
    const background = tints.length === 1 ? `linear-gradient(${tints[0]}, ${tints[0]})` : `linear-gradient(90deg in oklab, ${tints.map((tint, index) =>
      `${tint} ${index ? at(index * share + blend) : '0%'} ${index < tints.length - 1 ? at((index + 1) * share - blend) : '100%'}`).join(', ')})`;
    const swatch = `linear-gradient(90deg, ${colors.map((color, index) => `${color} ${index * 100 / colors.length}% ${(index + 1) * 100 / colors.length}%`).join(', ')})`;
    return `--mark:${colors[0]};--mark-colors:${swatch};--mark-background:${background}`;
  }
  tagsOf = task => (this.hasColumn('tags') ? this.state.data.settings.tags || [] : []).filter(tag => task.tagIds?.includes(tag.id));
  install() {
    document.addEventListener('click', event => {
      const link = event.target.closest('a[data-open-url]');
      if (!link) return;
      event.preventDefault();
      this.#openPortal(link.getAttribute('href'));
    });
  }
}
