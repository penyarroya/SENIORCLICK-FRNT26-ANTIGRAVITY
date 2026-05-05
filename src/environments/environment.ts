// src/environments/environment.ts
export const environment = {
//  
  production: true,
  
  // URL de tu API Gateway en el servidor de producción
  // Ejemplo: 'https://api.tu-dominio.com/api' o una IP pública 'http://203.0.113.5:8222/api'
  apiGateway: 'http://localhost:8222/api', 
  
  // 🔥 AGREGAR LA URL DEL HEALTH CHECK
  healthUrl: 'http://localhost:8222/actuator/health',
  
  // Los prefijos se mantienen igual si tu RouteLocator en el Gateway no cambia
  authEndpoint: '/auth',
  userEndpoint: '/users',
  inventoryEndpoint: '/inventory'
};