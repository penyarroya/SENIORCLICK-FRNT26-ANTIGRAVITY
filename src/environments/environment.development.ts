//import { ContributionService } from "../app/features/services/maintinance/contributions/contributions.service";

// src/environments/environment.development.ts
export const environment = {
  production: false,
  // La puerta de entrada a todos tus microservicios
  apiGateway: 'http://localhost:8222/api',
  
  // 🔥 Agregar la URL del health check (sin /api)
  healthUrl: 'http://localhost:8222/actuator/health',
  
  // Prefijos de cada microservicio configurados en tu Gateway (RouteLocator)
  authEndpoint: '/auth',
  userEndpoint: '/users',
  inventoryEndpoint: '/inventory',
  institutionEndpoint: '/v1/institutions',
  roleEndpoint: '/v1/roles',
  permissionEndpoint: '/v1/permissions',
  profileEndpoint: '/v1/profiles',
  preferenceEndpoint: '/v1/preferences',
  projectEndpoint: '/v1/projects',
  collectionEndpoint: '/v1/collections',
  topicEndpoint: '/v1/topics',
  subtopicEndpoint: '/v1/subtopics',
  pagesEndpoint: '/v1/pages',
  resourceEndpoint: '/v1/resources',
  commentEndpoint: '/v1/comments',
  contributionEndpoint: '/v1/contributions',
  enrrollmentEndpoint: '/v1/enrollments',
  userProgressEndpoint: '/v1/user-progress',
  aiEndpoint: '/v1/ai', 
};