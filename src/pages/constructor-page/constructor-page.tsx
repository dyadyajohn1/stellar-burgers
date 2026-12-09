import { ConstructorPageUI } from '@ui-pages';

import { selectIngredientsLoading } from '@services/slices/ingredientsSlice';
import { useSelector } from '@services/store';

export const ConstructorPage = (): React.JSX.Element => {
  const isIngredientsLoading = useSelector(selectIngredientsLoading);

  return <ConstructorPageUI isIngredientsLoading={isIngredientsLoading} />;
};
