import { fetchIngredients, ingredientsReducer } from '../ingredientsSlice';

import type { TIngredient } from '@utils-types';

const mockIngredients: TIngredient[] = [
  {
    _id: '643d69a5c3f7b9001cfa093c',
    name: 'Краторная булка N-200i',
    type: 'bun',
    proteins: 80,
    fat: 24,
    carbohydrates: 53,
    calories: 420,
    price: 1255,
    image: 'https://code.s3.yandex.net/react/code/bun-02.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png',
  },
];

describe('ingredientsSlice reducer', () => {
  test('возвращает начальное состояние при вызове с undefined и неизвестным экшеном', (): void => {
    const result = ingredientsReducer(undefined, { type: 'UNKNOWN' });

    expect(result).toEqual({ items: [], isLoading: false, error: null });
  });

  test('не изменяет состояние при вызове с неизвестным экшеном', (): void => {
    const state = { items: mockIngredients, isLoading: false, error: null };

    expect(ingredientsReducer(state, { type: 'UNKNOWN' })).toBe(state);
  });

  test('обрабатывает fetchIngredients.pending', (): void => {
    const state = {
      items: mockIngredients,
      isLoading: false,
      error: 'Старая ошибка',
    };
    const result = ingredientsReducer(state, fetchIngredients.pending('request-id'));

    expect(result).toEqual({
      items: mockIngredients,
      isLoading: true,
      error: null,
    });
  });

  test('обрабатывает fetchIngredients.fulfilled и сохраняет ингредиенты', (): void => {
    const state = { items: [], isLoading: true, error: null };
    const result = ingredientsReducer(
      state,
      fetchIngredients.fulfilled(mockIngredients, 'request-id')
    );

    expect(result).toEqual({ items: mockIngredients, isLoading: false, error: null });
  });

  test('обрабатывает fetchIngredients.rejected и сохраняет текст ошибки', (): void => {
    const state = { items: [], isLoading: true, error: null };
    const result = ingredientsReducer(
      state,
      fetchIngredients.rejected(
        new Error('Ошибка сети'),
        'request-id',
        undefined,
        'Сервер недоступен'
      )
    );

    expect(result).toEqual({ items: [], isLoading: false, error: 'Сервер недоступен' });
  });

  test('обрабатывает fetchIngredients.rejected без payload и ставит текст ошибки по умолчанию', (): void => {
    const state = { items: [], isLoading: true, error: null };
    const result = ingredientsReducer(
      state,
      fetchIngredients.rejected(new Error('Ошибка сети'), 'request-id')
    );

    expect(result).toEqual({
      items: [],
      isLoading: false,
      error: 'Не удалось загрузить ингредиенты',
    });
  });
});
