import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

const mockUseAuth = vi.fn();

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderProtected() {
  return render(
    <MemoryRouter initialEntries={['/entries']}>
      <Routes>
        <Route path="/login" element={<div>Login screen</div>} />
        <Route
          path="/entries"
          element={
            <ProtectedRoute>
              <div>Private entries</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('redirects to /login when logged out', () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    renderProtected();

    expect(screen.getByText('Login screen')).toBeInTheDocument();
  });

  it('renders children when logged in', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Asha' }, loading: false });
    renderProtected();

    expect(screen.getByText('Private entries')).toBeInTheDocument();
  });
});
