import { BurgerConstructorUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  selectConstructorBun,
  selectConstructorIngredients,
  selectConstructorPrice,
} from '@services/slices/constructorSlice';
import {
  clearOrder,
  createOrder,
  selectOrderModalData,
  selectOrderRequest,
} from '@services/slices/orderSlice';
import { selectIsAuthenticated } from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

export const BurgerConstructor = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const bun = useSelector(selectConstructorBun);
  const ingredients = useSelector(selectConstructorIngredients);
  const price = useSelector(selectConstructorPrice);
  const orderRequest = useSelector(selectOrderRequest);
  const orderModalData = useSelector(selectOrderModalData);

  const onOrderClick = (): void => {
    if (!isAuthenticated) {
      void navigate('/login', { state: { from: location } });
      return;
    }

    if (!bun || orderRequest) {
      return;
    }

    const ingredientIds = [bun._id, ...ingredients.map((item) => item._id), bun._id];
    void dispatch(createOrder(ingredientIds));
  };

  const closeOrderModal = (): void => {
    dispatch(clearOrder());
  };

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={{ bun, ingredients }}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};
