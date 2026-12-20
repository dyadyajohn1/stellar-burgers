import { expect, test } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

const HAR_FILE = 'tests/hars/api.har';
const HAR_URL = '**/api/**';
const BASE_URL = 'http://localhost:4000';

const INGREDIENT = {
  bun: 'Краторная булка N-200i',
  main: 'Биокотлета из марсианской Магнолии',
  mainDetails: 'Филе Люминесцентного тетраодонтимформа',
  sauce: 'Соус Spicy-X',
};

const MODAL_ROOT = '#modals';
const MOCK_USER_NAME = 'Тестовый пользователь';
const MOCK_ORDER_NUMBER = '12345';

const getIngredientsContent = (page: Page): Locator =>
  page.getByTestId('ingredients-content');

const getCategoryList = (page: Page, category: string): Locator =>
  getIngredientsContent(page)
    .getByRole('heading', { name: category, exact: true })
    .locator('xpath=following-sibling::ul');

const getCard = (page: Page, category: string, name: string): Locator =>
  getCategoryList(page, category).getByRole('listitem').filter({ hasText: name });

const getCardPrice = async (card: Locator): Promise<number> =>
  Number((await card.getByTestId('ingredient-cost').innerText()).trim());

const addIngredient = async (card: Locator): Promise<void> => {
  await card.getByRole('button', { name: 'Добавить' }).click();
};

const openConstructor = async (page: Page): Promise<void> => {
  await page.goto('/');
  await expect(getIngredientsContent(page)).toBeVisible();
};

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR(HAR_FILE, { url: HAR_URL, notFound: 'abort' });
  });

  test('добавление булки в конструктор', async ({ page }) => {
    await openConstructor(page);

    const bunCard = getCard(page, 'Булки', INGREDIENT.bun);
    const bunPrice = await getCardPrice(bunCard);

    await expect(page.getByText(`${INGREDIENT.bun} (верх)`)).toHaveCount(0);
    await expect(page.getByText('Выберите булки').first()).toBeVisible();

    await addIngredient(bunCard);

    await expect(page.getByText(`${INGREDIENT.bun} (верх)`)).toBeVisible();
    await expect(page.getByText(`${INGREDIENT.bun} (низ)`)).toBeVisible();
    await expect(bunCard.locator('.counter__num')).toHaveText('2');
    await expect(page.getByTestId('constructor-total')).toHaveText(String(bunPrice * 2));
  });

  test('добавление начинки и соуса в конструктор', async ({ page }) => {
    await openConstructor(page);

    const bunCard = getCard(page, 'Булки', INGREDIENT.bun);
    const mainCard = getCard(page, 'Начинки', INGREDIENT.main);
    const sauceCard = getCard(page, 'Соусы', INGREDIENT.sauce);

    const bunPrice = await getCardPrice(bunCard);
    const mainPrice = await getCardPrice(mainCard);
    const saucePrice = await getCardPrice(sauceCard);

    await addIngredient(bunCard);
    await addIngredient(mainCard);
    await addIngredient(sauceCard);

    const items = page.getByTestId('constructor-item');
    await expect(items).toHaveCount(2);
    await expect(items.filter({ hasText: INGREDIENT.main })).toHaveCount(1);
    await expect(items.filter({ hasText: INGREDIENT.sauce })).toHaveCount(1);
    await expect(mainCard.locator('.counter__num')).toHaveText('1');
    await expect(sauceCard.locator('.counter__num')).toHaveText('1');

    const expectedPrice = bunPrice * 2 + mainPrice + saucePrice;
    await expect(page.getByTestId('constructor-total')).toHaveText(
      String(expectedPrice)
    );
  });

  test('открытие модального окна ингредиента и отображение его данных', async ({
    page,
  }) => {
    await openConstructor(page);

    const mainCard = getCard(page, 'Начинки', INGREDIENT.mainDetails);
    await mainCard.getByRole('link').click();

    const modal = page.locator(MODAL_ROOT);
    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();
    await expect(modal.getByText(INGREDIENT.mainDetails, { exact: true })).toBeVisible();
    await expect(modal.getByText('Калории, ккал')).toBeVisible();
    await expect(modal.getByText('643', { exact: true })).toBeVisible();
    await expect(modal.getByText('Белки, г')).toBeVisible();
    await expect(modal.getByText('44', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/ingredients\/643d69a5c3f7b9001cfa093e$/);
  });

  test('закрытие модального окна ингредиента по клику на крестик', async ({ page }) => {
    await openConstructor(page);

    await getCard(page, 'Булки', INGREDIENT.bun).getByRole('link').click();

    const modal = page.locator(MODAL_ROOT);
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

    await getCard(page, 'Соусы', INGREDIENT.sauce).getByRole('link').click();

    const modal = page.locator(MODAL_ROOT);
    await expect(
      modal.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await page.getByTestId('modal-overlay').click({ position: { x: 5, y: 5 } });

    await expect(modal.getByRole('heading', { name: 'Детали ингредиента' })).toHaveCount(
      0
    );
    await expect(page).toHaveURL('/');
  });

  test('создание заказа авторизованным пользователем', async ({ page, context }) => {
    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'fake-refresh-token');
    });
    await context.addCookies([
      { name: 'accessToken', value: 'Bearer fake-access-token', url: BASE_URL },
    ]);

    await openConstructor(page);
    await expect(page.getByText(MOCK_USER_NAME)).toBeVisible();

    await addIngredient(getCard(page, 'Булки', INGREDIENT.bun));
    await addIngredient(getCard(page, 'Начинки', INGREDIENT.main));

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const modal = page.locator(MODAL_ROOT);
    await expect(modal.getByRole('heading', { level: 2 })).toHaveText(MOCK_ORDER_NUMBER);
    await expect(modal.getByText('идентификатор заказа')).toBeVisible();

    await expect(page.getByText(`${INGREDIENT.bun} (верх)`)).toHaveCount(0);
    await expect(page.getByText(`${INGREDIENT.bun} (низ)`)).toHaveCount(0);
    await expect(page.getByTestId('constructor-item')).toHaveCount(0);
    await expect(page.getByText('Выберите булки').first()).toBeVisible();
    await expect(page.getByText('Выберите начинку')).toBeVisible();
    await expect(page.getByTestId('constructor-total')).toHaveText('0');

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal.getByText('идентификатор заказа')).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
  });
});
