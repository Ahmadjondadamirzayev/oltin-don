import { t } from '../i18n';

const uzbekDays = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

/** Index of today in the settings hours array (0 = Dushanba). */
export function todayIndex() {
  return (new Date().getDay() + 6) % 7;
}

export function isOpenNow(hours = []) {
  const row = hours[todayIndex()];
  if (!row || row.closed) return false;
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const toMinutes = (value) => {
    const [h, m] = String(value || '').split(':').map(Number);
    return h * 60 + m;
  };
  return minutes >= toMinutes(row.open) && minutes < toMinutes(row.close);
}

export function todayLabel() {
  return uzbekDays[new Date().getDay()] || t('common.today');
}
