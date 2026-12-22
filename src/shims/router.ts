import { useLocation, useNavigate, useParams } from 'react-router-dom';

export { useLocation, useNavigate, useParams };

export function useHistory() {
  const navigate = useNavigate();
  return {
    push: (to: string) => navigate(to),
    replace: (to: string) => navigate(to, { replace: true }),
    goBack: () => navigate(-1),
  };
}
