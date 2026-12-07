/** All server settings, read once from the environment with safe defaults. */
export const config = {
  port: Number(process.env.PORT ?? 3001),
};
