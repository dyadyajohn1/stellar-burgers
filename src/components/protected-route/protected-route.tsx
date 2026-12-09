import { Preloader } from '@ui';
import { Navigate, useLocation } from 'react-router-dom';

import { selectIsAuthChecked, selectIsAuthenticated } from '@services/slices/userSlice';
import { useSelector } from '@services/store';

import type { TProtectedRouteProps } from './type';
import type { Location } from 'react-router-dom';

type TLocationState = { from?: Location };

export const ProtectedRoute = ({
  children,
  onlyUnAuth = false,
}: TProtectedRouteProps): React.JSX.Element => {
  const location = useLocation();
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (onlyUnAuth) {
    const from = (location.state as TLocationState | null)?.from;
    return isAuthenticated ? <Navigate to={from ?? '/'} replace /> : children;
  }

  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};
