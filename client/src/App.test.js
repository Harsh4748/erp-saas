import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }) => <div>{children}</div>,
  Routes: ({ children }) => <div>{children}</div>,
  Route: ({ path, element }) => (path === '/' ? element : null),
  Navigate: ({ to }) => <div>Redirecting to {to}</div>,
  Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>
}), { virtual: true });

test('renders the public landing page', () => {
  render(<App />);
  expect(screen.getByText(/welcome to erp saas/i)).toBeInTheDocument();
});
