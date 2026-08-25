export const validateUser = (user) => {
  const errors = {};

  if (!user.name?.trim()) {
    errors.name = "Nombre obligatorio";
  }

  if (!user.email?.trim()) {
    errors.email = "Email obligatorio";
  }

  if (!/\S+@\S+\.\S+/.test(user.email)) {
    errors.email = "Email inválido";
  }

  return errors;
};