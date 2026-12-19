import type { TIngredient } from '@utils-types';

export type TAppContentProps = {
  ingredients: TIngredient[];
  isLoading: boolean;
  error: string | null;
};
