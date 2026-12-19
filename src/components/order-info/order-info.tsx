import { OrderInfoUI, Preloader } from '@ui';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { selectIngredients } from '@services/slices/ingredientsSlice';
import {
  fetchOrderByNumber,
  selectOrderInfo,
  selectOrderInfoError,
  selectOrderInfoLoading,
} from '@services/slices/orderInfoSlice';
import { useDispatch, useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

export const OrderInfo = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { number } = useParams<{ number: string }>();

  const orderData = useSelector(selectOrderInfo);
  const isLoading = useSelector(selectOrderInfoLoading);
  const error = useSelector(selectOrderInfoError);
  const ingredients = useSelector(selectIngredients);

  const orderNumber = Number(number);

  useEffect(() => {
    if (Number.isNaN(orderNumber)) {
      return;
    }

    void dispatch(fetchOrderByNumber(orderNumber));
  }, [dispatch, orderNumber]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) {
      return null;
    }

    const date = new Date(orderData.createdAt);

    const ingredientsInfo = orderData.ingredients.reduce<TIngredientsWithCount>(
      (acc, id) => {
        const ingredient = ingredients.find((item) => item._id === id);

        if (!ingredient) {
          return acc;
        }

        const existing = acc[id];

        if (existing) {
          acc[id] = { ...existing, count: existing.count + 1 };
        } else {
          acc[id] = { ...ingredient, count: 1 };
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (sum, item) => sum + item.price * item.count,
      0
    );

    return { ...orderData, ingredientsInfo, date, total };
  }, [orderData, ingredients]);

  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return <p className="text text_type_main-medium mt-10 pl-5">{error}</p>;
  }

  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
