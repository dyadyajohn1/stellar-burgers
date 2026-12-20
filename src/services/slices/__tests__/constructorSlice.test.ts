import {
  addIngredient,
  clearConstructor,
  constructorReducer,
  moveIngredient,
  removeIngredient,
} from '../constructorSlice';
import { createOrder } from '../orderSlice';

import type { TConstructorIngredient, TIngredient, TOrder } from '@utils-types';

const mockBun: TIngredient = {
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
};

const mockMain: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0940',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  proteins: 420,
  fat: 124,
  carbohydrates: 53,
  calories: 424,
  price: 424,
  image: 'https://code.s3.yandex.net/react/code/meat-03.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/meat-03-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/meat-03-large.png',
};

const mockSauce: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0942',
  name: 'Соус Spicy-X',
  type: 'sauce',
  proteins: 30,
  fat: 20,
  carbohydrates: 40,
  calories: 30,
  price: 90,
  image: 'https://code.s3.yandex.net/react/code/sauce-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/sauce-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/sauce-02-large.png',
};

const mockBunInConstructor: TConstructorIngredient = { ...mockBun, id: 'bun-id' };
const mockMainInConstructor: TConstructorIngredient = { ...mockMain, id: 'main-id' };
const mockSauceInConstructor: TConstructorIngredient = { ...mockSauce, id: 'sauce-id' };

const mockOrder: TOrder = {
  _id: 'mock-order-id',
  status: 'done',
  name: 'Краторный бургер',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:01:00.000Z',
  number: 12345,
  ingredients: [mockBun._id, mockMain._id, mockBun._id],
};

describe('burgerConstructor reducer', () => {
  test('возвращает начальное состояние при вызове с undefined и неизвестным экшеном', (): void => {
    const result = constructorReducer(undefined, { type: 'UNKNOWN' });

    expect(result).toEqual({ bun: null, ingredients: [] });
  });

  test('не изменяет состояние при вызове с неизвестным экшеном', (): void => {
    const state = {
      bun: mockBunInConstructor,
      ingredients: [mockMainInConstructor],
    };

    expect(constructorReducer(state, { type: 'UNKNOWN' })).toBe(state);
  });

  test('addIngredient добавляет булку в конструктор', (): void => {
    const result = constructorReducer(undefined, addIngredient(mockBun));

    expect(result.bun).toMatchObject({
      ...mockBun,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(String),
    });
    expect(result.ingredients).toEqual([]);
  });

  test('addIngredient добавляет начинку и соус в массив ингредиентов', (): void => {
    const state = { bun: null, ingredients: [] };
    const withMain = constructorReducer(state, addIngredient(mockMain));
    const withSauce = constructorReducer(withMain, addIngredient(mockSauce));

    expect(withSauce.bun).toBeNull();
    expect(withSauce.ingredients).toHaveLength(2);
    expect(withSauce.ingredients[0]).toMatchObject({
      ...mockMain,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(String),
    });
    expect(withSauce.ingredients[1]).toMatchObject({
      ...mockSauce,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(String),
    });
  });

  test('addIngredient заменяет булку и не меняет массив ингредиентов', (): void => {
    const state = {
      bun: mockBunInConstructor,
      ingredients: [mockMainInConstructor],
    };
    const newBun: TIngredient = {
      ...mockBun,
      _id: '643d69a5c3f7b9001cfa093d',
      name: 'Флюоресцентная булка R2-D3',
      price: 988,
    };

    const result = constructorReducer(state, addIngredient(newBun));

    expect(result.bun).toMatchObject({
      ...newBun,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(String),
    });
    expect(result.bun).not.toMatchObject({ id: mockBunInConstructor.id });
    expect(result.ingredients).toEqual([mockMainInConstructor]);
  });

  test('removeIngredient удаляет ингредиент по id', (): void => {
    const state = {
      bun: mockBunInConstructor,
      ingredients: [mockMainInConstructor, mockSauceInConstructor],
    };

    const result = constructorReducer(state, removeIngredient('main-id'));

    expect(result).toEqual({
      bun: mockBunInConstructor,
      ingredients: [mockSauceInConstructor],
    });
  });

  test('moveIngredient меняет ингредиенты местами', (): void => {
    const state = {
      bun: null,
      ingredients: [mockMainInConstructor, mockSauceInConstructor],
    };

    const result = constructorReducer(state, moveIngredient({ from: 0, to: 1 }));

    expect(result.ingredients.map((item) => item.id)).toEqual(['sauce-id', 'main-id']);
  });

  test('clearConstructor очищает булку и ингредиенты', (): void => {
    const state = {
      bun: mockBunInConstructor,
      ingredients: [mockMainInConstructor, mockSauceInConstructor],
    };

    const result = constructorReducer(state, clearConstructor());

    expect(result).toEqual({ bun: null, ingredients: [] });
  });

  test('createOrder.fulfilled очищает конструктор', (): void => {
    const state = {
      bun: mockBunInConstructor,
      ingredients: [mockMainInConstructor],
    };
    const action = createOrder.fulfilled(mockOrder, 'request-id', [
      mockBun._id,
      mockMain._id,
      mockBun._id,
    ]);

    const result = constructorReducer(state, action);

    expect(result).toEqual({ bun: null, ingredients: [] });
  });

  test('createOrder.pending не меняет конструктор', (): void => {
    const state = {
      bun: mockBunInConstructor,
      ingredients: [mockMainInConstructor],
    };
    const action = createOrder.pending('request-id', [mockBun._id, mockMain._id]);

    expect(constructorReducer(state, action)).toBe(state);
  });

  test('createOrder.rejected не меняет конструктор', (): void => {
    const state = {
      bun: mockBunInConstructor,
      ingredients: [mockMainInConstructor],
    };
    const action = createOrder.rejected(
      new Error('Ошибка сети'),
      'request-id',
      [mockBun._id, mockMain._id],
      'Не удалось оформить заказ'
    );

    expect(constructorReducer(state, action)).toBe(state);
  });
});
