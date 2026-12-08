# TwinIoT — Práctica 5.4

Gemelo digital articulado de excavadora IoT. Frontend HTML/CSS/JS y Three.js; backend existente FastAPI en Ubuntu AWS.

## Estado
Repositorio inicial. Pendiente recuperar CONTROL (joystick, gestos, giroscopio, voz), verificar OpenAPI, catálogo, autenticación y eventos WSS, y obtener fotografías y dimensiones del vehículo propio. REAL debe permanecer bloqueado hasta verificar contratos y seguridad.

## Infraestructura
- API candidata: https://vehiculoo-iot.duckdns.org
- Swagger: https://vehiculoo-iot.duckdns.org/docs
- WSS candidato: wss://vehiculoo-iot.duckdns.org/ws/control/1 (ruta y puerto sin verificar)

No se modificará el backend ni RDS. DEMO no enviará órdenes físicas. No se almacenarán secretos en el repositorio.
