import { expect, test } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

const HAR_FILE = 'tests/hars/api.har';
const HAR_URL = '**/api/**';
const BASE_URL = 'http://localhost:4000';

const INGREDIENTS_CONTENT = '[class*="burger-ingredients__content"]';
const INGREDIENT_COST = '[class*="burger-ingredient__cost"] p';
const CONSTRUCTOR_ITEM = '[class*="burger-constructor-element__element_fullwidth"]';
const CONSTRUCTOR_TOTAL = '[class*="burger-constructor__text"]';
const MODAL = '#modals';

const MOCK_USER_NAME = 'Тестовый пользователь';
const MOCK_ORDER_NUMBER = '12345';

const CATEGORY = {
  bun: 'Булки',
  main: 'Начинки',
  sauce: 'Соусы',
} as const;

type TCategory = keyof typeof CATEGORY;

const getCategoryList = (page: Page, category: TCategory): Locator =>
  page
    .locator(INGREDIENTS_CONTENT)
    .getByRole('heading', { name: CATEGORY[category], exact: true })
    .locator('xpath=following-sibling::ul[1]');

const getCard = (page: Page, category: TCategory, index = 0): Locator =>
  getCategoryList(page, category).locator('li').nth(index);

const getCardName = async (card: Locator): Promise<string> =>
  (await card.locator('a > p').innerText()).trim();

const getCardPrice = async (card: Locator): Promise<number> =>
  Number((await card.locator(INGREDIENT_COST).innerText()).trim());

const addIngredient = async (card: Locator): Promise<void> => {
  await card.getByRole('button', { name: 'Добавить' }).click();
};

const openConstructor = async (page: Page): Promise<void> => {
  await page.goto('/');
  await expect(page.locator(INGREDIENTS_CONTENT)).toBeVisible();
};

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR(HAR_FILE, { url: HAR_URL, notFound: 'abort' });
  });

  test('добавление булки в конструктор', async ({ page }) => {
    await openConstructor(page);

    const bunCard = getCard(page, 'bun');
    const bunName = await getCardName(bunCard);
    const bunPrice = await getCardPrice(bunCard);

    await expect(page.locator('.constructor-element_pos_top')).toHaveCount(0);
    await expect(page.getByText('Выберите булки').first()).toBeVisible();

    await addIngredient(bunCard);

    await expect(
      page.locator('.constructor-element_pos_top .constructor-element__text')
    ).toHaveText(`${bunName} (верх)`);
    await expect(
      page.locator('.constructor-element_pos_bottom .constructor-element__text')
    ).toHaveText(`${bunName} (низ)`);
    await expect(bunCard.locator('.counter__num')).toHaveText('2');
    await expect(page.locator(CONSTRUCTOR_TOTAL)).toHaveText(String(bunPrice * 2));
  });

  test('добавление начинки и соуса в конструктор', async ({ page }) => {
    await openConstructor(page);

    const bunCard = getCard(page, 'bun');
    const mainCard = getCard(page, 'main');
    const sauceCard = getCard(page, 'sauce');

    const bunPrice = await getCardPrice(bunCard);
    const mainName = await getCardName(mainCard);
    const mainPrice = await getCardPrice(mainCard);
    const sauceName = await getCardName(sauceCard);
    const saucePrice = await getCardPrice(sauceCard);

    await addIngredient(bunCard);
    await addIngredient(mainCard);
    await addIngredient(sauceCard);

    const items = page.locator(CONSTRUCTOR_ITEM);
    await expect(items).toHaveCount(2);
    await expect(items.filter({ hasText: mainName })).toHaveCount(1);
    await expect(items.filter({ hasText: sauceName })).toHaveCount(1);
    await expect(mainCard.locator('.counter__num')).toHaveText('1');
    await expect(sauceCard.locator('.counter__num')).toHaveText('1');

    const expectedPrice = bunPrice * 2 + mainPrice + saucePrice;
    await expect(page.locator(CONSTRUCTOR_TOTAL)).toHaveText(String(expectedPrice));
  });

  test('открытие модального окна ингредиента и отображение его данных', async ({
    page,
  }) => {
    await openConstructor(page);

    // Вторая начинка в HAR: «Филе Люминесцентного тетраодонтимформа», 643 ккал
    const mainCard = getCard(page, 'main', 1);
    const mainName = await getCardName(mainCard);
    const mainId = '643d69a5c3f7b9001cfa093e';

    await mainCard.locator('a').click();

    const modal = page.locator(MODAL);
    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();
    await expect(modal.getByText(mainName, { exact: true })).toBeVisible();
    await expect(modal.getByText('Калории, ккал')).toBeVisible();
    await expect(modal.getByText('643', { exact: true })).toBeVisible();
    await expect(modal.getByText('Белки, г')).toBeVisible();
    await expect(modal.getByText('44', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/ingredients/${mainId}$`));
  });

  test('закрытие модального окна ингредиента по клику на крестик', async ({ page }) => {
    await openConstructor(page);

    const bunCard = getCard(page, 'bun');
    await bunCard.locator('a').click();

    const modal = page.locator(MODAL);
    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal.getByRole('heading', { name: 'Детали ингредиента' })).toHaveCount(
      0
    );
    await expect(page).toHaveURL('/');
  });

  test('закрытие модального окна ингредиента по клику на оверлей', async ({ page }) => {
    await openConstructor(page);

    const sauceCard = getCard(page, 'sauce');
    await sauceCard.locator('a').click();

    const modal = page.locator(MODAL);
    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    // Клик в левый верхний угол оверлея, чтобы не попасть в само окно
    await page
      .locator('#modals [class*="modal-overlay__overlay"]')
      .click({ position: { x: 5, y: 5 } });

    await expect(modal.getByRole('heading', { name: 'Детали ингредиента' })).toHaveCount(
      0
    );
    await expect(page).toHaveURL('/');
  });

  test('создание заказа авторизованным пользователем', async ({ page, context }) => {
    // Фейковые токены авторизации до загрузки приложения
    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'fake-refresh-token');
    });
    await context.addCookies([
      { name: 'accessToken', value: 'Bearer fake-access-token', url: BASE_URL },
    ]);

    await openConstructor(page);
    await expect(page.getByText(MOCK_USER_NAME)).toBeVisible();

    await addIngredient(getCard(page, 'bun'));
    await addIngredient(getCard(page, 'main'));

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const modal = page.locator(MODAL);
    await expect(modal.getByRole('heading', { level: 2 })).toHaveText(MOCK_ORDER_NUMBER);
    await expect(modal.getByText('идентификатор заказа')).toBeVisible();

    // Конструктор очищен после успешного заказа
    await expect(page.locator('.constructor-element_pos_top')).toHaveCount(0);
    await expect(page.locator('.constructor-element_pos_bottom')).toHaveCount(0);
    await expect(page.locator(CONSTRUCTOR_ITEM)).toHaveCount(0);
    await expect(page.getByText('Выберите булки').first()).toBeVisible();
    await expect(page.getByText('Выберите начинку')).toBeVisible();
    await expect(page.locator(CONSTRUCTOR_TOTAL)).toHaveText('0');

    // Закрытие модального окна заказа
    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal.getByText('идентификатор заказа')).toHaveCount(0);
    await expect(page.locator('[class*="modal-overlay__overlay"]')).toHaveCount(0);
  });
});
