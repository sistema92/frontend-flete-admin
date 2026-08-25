export const statusLabels = {
  pending: "Pendiente",
  route: "En curso",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const statusColors = {
  pending: "#FF9500",
  route: "#5856D6",
  delivered: "#34C759",
  cancelled: "#FF3B30",
};

export const statusOrder = {
  pending: 1,
  route: 2,
  delivered: 3,
  cancelled: 4,
};

export const formatARS = (value: number | string) => {
  if (!value) return "No asignado";

  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(Number(value));
};