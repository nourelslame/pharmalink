import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { api } from '../../lib/api';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  newPassword: z.string().min(8, '8 caractères minimum'),
  confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"]
});

type FormData = z.infer<typeof schema>;

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (!token) {
    return (
      <div className="text-center glass-card p-10">
        <h2 className="text-2xl font-bold text-red-400 mb-4">Lien invalide</h2>
        <p className="text-slate-300 mb-6">Le lien de réinitialisation est manquant ou invalide.</p>
        <Button onClick={() => navigate('/forgot-password')}>Demander un nouveau lien</Button>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    try {
      setIsLoading(true);
      await api.post('/auth/reset-password', { token, newPassword: data.newPassword });
      toast.success('Mot de passe mis à jour avec succès !');
      navigate('/auth/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="glass-card p-8 sm:p-10">
        <h2 className="text-3xl font-bold text-white mb-2 text-center">Nouveau mot de passe</h2>
        <p className="text-slate-400 mb-8 text-center">
          Veuillez entrer votre nouveau mot de passe.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            label="Nouveau mot de passe"
            type={showPassword ? 'text' : 'password'}
            leftIcon={<Lock size={18} />}
            rightIcon={
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <Input
            label="Confirmer le mot de passe"
            type={showPassword ? 'text' : 'password'}
            leftIcon={<Lock size={18} />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Réinitialiser le mot de passe
          </Button>
        </form>
      </div>
    </div>
  );
};
