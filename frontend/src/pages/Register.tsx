import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { isStrongPassword, passwordHelp } from '../utils/validation';

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const passwordValid = isStrongPassword(password);
  const confirmMatch = password === passwordConfirm && passwordConfirm.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!passwordValid || !confirmMatch) return;
    setLoading(true);
    try {
      await register(name, email, password, passwordConfirm);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Cadastrar</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          type="text"
          name="name"
          label="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
          autoComplete="name"
        />
        <Input
          type="email"
          name="email"
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <Input
          type="password"
          name="password"
          label="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          error={password.length > 0 && !passwordValid ? passwordHelp : undefined}
          autoComplete="new-password"
        />
        <Input
          type="password"
          name="passwordConfirm"
          label="Confirmar senha"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          required
          error={passwordConfirm.length > 0 && !confirmMatch ? 'As senhas não conferem.' : undefined}
          autoComplete="new-password"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button
          type="submit"
          disabled={loading || !passwordValid || !confirmMatch}
        >
          {loading ? 'Cadastrando...' : 'Cadastrar'}
        </Button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Já tem conta? <Link to="/login" className="text-blue-600 hover:underline">Entrar</Link>
      </p>
    </div>
  );
}
