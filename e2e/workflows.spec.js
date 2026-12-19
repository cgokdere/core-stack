const { readFile } = require('node:fs/promises');
const { test, expect } = require('./fixtures');
const { DEMO_PASSWORD } = require('../backend/src/seed');

const PARENT = 'selin.yildiz@example.com';
const CHILD = 'deniz.yildiz@example.com';
const TEACHER = 'murat.kaya@example.com';
const UNLINKED = 'can.demir@example.com';

async function login(page, email) {
  await page.goto('/login');
  await page.getByLabel('E-posta').fill(email);
  await page.getByLabel('Şifre', { exact: true }).fill(DEMO_PASSWORD);
  await page.getByRole('button', { name: 'Giriş yap' }).click();
}

async function openChild(page, name = 'Deniz Yıldız') {
  await page.getByRole('link', { name: `Aç: ${name}` }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
}

async function tab(page, name) {
  await page.getByRole('tab', { name, exact: true }).click();
  return page.getByRole('tabpanel', { name, exact: true });
}

async function apiStatus(page, pathname) {
  return page.evaluate(async (route) => {
    const response = await fetch(route, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    return response.status;
  }, pathname);
}

test('M1 signs in and routes each account to its own screens', async ({ page }) => {
  await page.goto('/children');
  await expect(page).toHaveURL(/\/login$/);
  await login(page, PARENT);
  await expect(page.getByRole('tab', { name: 'Bağlı uzmanlar' })).toBeVisible();
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, TEACHER);
  await openChild(page);
  await expect(page.getByRole('tab', { name: 'Uzman girdileri' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Bağlı uzmanlar' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, CHILD);
  await expect(page.getByRole('heading', { name: 'Görevlerim' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Haftalık program' })).toBeVisible();
  await page.goto('/children/1');
  await expect(page).toHaveURL(/\/my$/);
});

test('M2 links a specialist and removes access after confirmation', async ({ page, browser }) => {
  await login(page, PARENT);
  const panel = await tab(page, 'Bağlı uzmanlar');
  const childPath = new URL(page.url()).pathname;
  const form = panel.getByRole('form', { name: 'Uzman bağla' });
  await form.getByLabel('Uzmanın e-postası').fill('unregistered@example.com');
  await form.getByRole('button', { name: 'Bağla', exact: true }).click();
  await expect(form.getByRole('alert')).toContainText('kayıtlı bir uzman bulunamadı');
  await form.getByLabel('Uzmanın e-postası').fill(UNLINKED);
  await form.getByLabel('Uzman türü').selectOption('coach');
  await form.getByRole('button', { name: 'Bağla', exact: true }).click();
  await expect(panel.getByText('Can Demir', { exact: true })).toBeVisible();

  const specialist = await browser.newContext({ baseURL: new URL(page.url()).origin });
  try {
    const view = await specialist.newPage();
    await login(view, UNLINKED);
    await openChild(view);
    expect(await apiStatus(view, `/api${childPath}/events`)).toBe(200);

    await panel.getByRole('button', { name: 'Kaldır: Can Demir' }).click();
    await panel.getByRole('alertdialog').getByRole('button', { name: 'Evet, kaldır' }).click();
    await expect(panel.getByText('Can Demir', { exact: true })).toHaveCount(0);
    expect(await apiStatus(view, `/api${childPath}/events`)).toBe(403);
    await view.goto('/children');
    await expect(view.getByText(/Henüz size bağlanmış bir çocuk yok/)).toBeVisible();
  } finally {
    await specialist.close();
  }
});

test('M3 shows a new event in its scheduled week', async ({ page }) => {
  await login(page, TEACHER);
  await openChild(page);
  const schedule = await tab(page, 'Program');
  const form = schedule.getByRole('form', { name: 'Etkinlik ekle' });
  const title = 'E2E haftalık kitap kulübü';
  await form.getByLabel('Etkinlik başlığı').fill(title);
  await form.getByLabel('Başlangıç saati').fill('16:15');
  await form.getByLabel('Bitiş saati').fill('17:00');
  await form.getByRole('button', { name: 'Etkinliği ekle' }).click();
  await expect(schedule.getByText(title)).toBeVisible();
  await expect(schedule.getByText(title).locator('..')).toContainText('16:15');
  await page.getByRole('button', { name: 'Sonraki hafta' }).click();
  await expect(schedule.getByText(title)).toHaveCount(0);
  await page.getByRole('button', { name: 'Önceki hafta' }).click();
  await expect(schedule.getByText(title)).toBeVisible();
});

test('M4 shows the assigner when the child completes a task', async ({ page }) => {
  const title = 'E2E okuma alıştırması';
  await login(page, TEACHER);
  await openChild(page);
  const tasks = await tab(page, 'Görevler');
  const form = tasks.getByRole('form', { name: 'Görev ver' });
  await form.getByLabel('Görev başlığı').fill(title);
  await form.getByLabel('Açıklama').fill('Bir sayfa oku.');
  await form.getByRole('button', { name: 'Görevi ver' }).click();
  await expect(tasks.getByRole('listitem').filter({ hasText: title })).toContainText('Bekliyor');
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, CHILD);
  await page.getByRole('button', { name: `Yaptım: ${title}` }).click();
  await expect(page.getByRole('listitem').filter({ hasText: title })).toContainText('Tamamlandı');
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, TEACHER);
  await openChild(page);
  const assigned = await tab(page, 'Görevler');
  await assigned.getByRole('button', { name: /Verdiklerim/ }).click();
  await expect(assigned.getByRole('listitem').filter({ hasText: title })).toContainText('Tamamlandı');
});

test('M5 records an edit and keeps specialist observations from the child', async ({ page }) => {
  const title = 'E2E çalışma gözlemi';
  await login(page, TEACHER);
  await openChild(page);
  const childPath = new URL(page.url()).pathname;
  const entries = await tab(page, 'Uzman girdileri');
  const form = entries.getByRole('form', { name: 'Yeni girdi ekle' });
  await form.getByLabel('Başlık').fill(title);
  await form.getByLabel('Gözlem ve görüş').fill('Çalışmasını tamamladı.');
  await form.getByRole('button', { name: 'Girdiyi kaydet' }).click();
  await entries.getByRole('button', { name: `Düzenle: ${title}` }).click();
  const editForm = entries.getByRole('form', { name: 'Girdiyi düzenle' });
  await editForm.getByLabel('Gözlem ve görüş').fill('Çalışmasını bağımsız tamamladı.');
  await editForm.getByRole('button', { name: 'Değişiklikleri kaydet' }).click();
  const entry = entries.getByRole('listitem').filter({ hasText: title });
  await expect(entry).toContainText('Çalışmasını bağımsız tamamladı.');
  await expect(entry.getByText('Düzenlendi', { exact: true })).toBeVisible();
  await expect(entry.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/);
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, CHILD);
  await expect(page.getByRole('heading', { name: 'Görevlerim' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Uzman girdileri' })).toHaveCount(0);
  expect(await apiStatus(page, `/api${childPath}/entries`)).toBe(403);
});

test('M6 uploads, previews and downloads an image with the document access rules', async ({ page }) => {
  const name = 'e2e-belge.png';
  const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aBf8AAAAASUVORK5CYII=', 'base64');
  await login(page, PARENT);
  const documents = await tab(page, 'Belgeler');
  const childPath = new URL(page.url()).pathname;
  await documents.locator('input[type=file]').setInputFiles({ name, mimeType: 'image/png', buffer: image });
  await documents.getByRole('button', { name: 'Yükle' }).click();
  const row = documents.getByRole('row').filter({ hasText: name });
  await expect(row).toContainText('Selin Yıldız');

  const popupPromise = page.waitForEvent('popup');
  await row.getByRole('button', { name: `Görüntüle: ${name}` }).click();
  const preview = await popupPromise;
  await preview.waitForURL(/^blob:/);
  await expect(preview.locator('img')).toBeVisible();
  await preview.close();

  const downloadPromise = page.waitForEvent('download');
  await row.getByRole('button', { name: `İndir: ${name}` }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(name);
  expect(await readFile(await download.path())).toEqual(image);
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, CHILD);
  await expect(page.getByRole('heading', { name: 'Görevlerim' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Belgeler' })).toHaveCount(0);
  expect(await apiStatus(page, `/api${childPath}/documents`)).toBe(403);
});

test('M7 reports completion in total and by area for the selected week', async ({ page }) => {
  await login(page, 'ece.korkmaz@example.com');
  await page.getByRole('button', { name: 'Yaptım: Resim defterini tamamla' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Resim defterini tamamla' })).toContainText('Tamamlandı');
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, 'aylin.korkmaz@example.com');
  const stats = await tab(page, 'İstatistik');
  await expect(stats.getByTestId('total-rate')).toHaveText('%100');
  await expect(stats.getByTestId('total-count')).toHaveText('1 / 1 görev tamamlandı');
  await expect(stats.getByTestId('area-social').getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  await expect(stats.getByTestId('area-academic').getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  await page.getByRole('button', { name: 'Sonraki hafta' }).click();
  await expect(stats.getByTestId('total-count')).toHaveText('0 / 0 görev tamamlandı');
});

test('M8 generates labelled summaries by role, cites records and saves feedback', async ({ page }) => {
  await login(page, PARENT);
  const parentPanel = await tab(page, 'AI özeti');
  await parentPanel.getByRole('button', { name: 'Özet oluştur' }).click();
  await expect(parentPanel.getByText('AI-generated', { exact: true })).toBeVisible();
  const citation = parentPanel.getByTestId('ai-text').getByRole('link').first();
  const target = await citation.getAttribute('href');
  await citation.click();
  await expect(parentPanel.locator(target)).toBeVisible();
  await expect(parentPanel.getByTestId('ai-text')).toContainText('Deniz Yıldız için');
  await parentPanel.getByRole('button', { name: 'Faydalı' }).click();
  await expect(parentPanel.getByText('Geri bildiriminiz için teşekkürler.')).toBeVisible();
  await page.getByRole('button', { name: 'Çıkış' }).click();

  await login(page, TEACHER);
  await openChild(page);
  const specialistPanel = await tab(page, 'AI özeti');
  await specialistPanel.getByRole('button', { name: 'Özet oluştur' }).click();
  await expect(specialistPanel.getByText('AI-generated', { exact: true })).toBeVisible();
  await expect(specialistPanel.getByTestId('ai-text')).toContainText('Kayıtlar:');
  await expect(specialistPanel.getByTestId('ai-text')).toContainText('karar uzmana aittir');
});
