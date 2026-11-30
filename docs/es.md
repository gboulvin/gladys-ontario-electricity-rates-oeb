# Ontario electricity rates

Tarifas eléctricas de la Junta de Energía de Ontario (OEB): tarifa por horas (TOU), ultra-bajo nocturno (ULO) y escalonada, con el calendario de festivos de Ontario del que depende el horario TOU. Todo se calcula en local, sin cuenta.

## Instalación

1. En Gladys, abre **Integraciones** y la tienda de integraciones externas.
2. Busca **Ontario electricity rates** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor, abre **Descubrimiento** y añade el dispositivo **Ontario electricity rates**.

## Configuración

La OEB fija los precios (centavos por kWh) y los revisa cada 1 de noviembre aproximadamente. Los valores por defecto son los del 1 de noviembre de 2025: compruébalos en el [sitio de la OEB](https://www.oeb.ca/consumer-information-and-protection/electricity-rates) y edítalos en la pestaña **Configuración**. Los horarios (TOU: punta 7-11 y 17-19, intermedia 11-17, valle 19-7, fines de semana y festivos; ULO: ultra-bajo 23-7, punta 16-21 en días laborables) y los festivos (Año Nuevo, Día de la Familia, Viernes Santo, Día de la Reina Victoria, Día de Canadá, Día del Trabajo, Acción de Gracias, Navidad, Boxing Day) están incluidos, en hora de Ontario.

## Uso

El dispositivo publica cada minuto: el precio y periodo TOU, el precio y periodo ULO, los precios de los niveles 1 y 2 (en $/kWh) y el tipo de día (laborable, fin de semana o festivo). Los periodos son `off_peak`, `mid_peak`, `on_peak`, `ultra_low` y `weekend_off_peak`. La tarifa escalonada pasa al nivel 2 por encima de 1000 kWh al mes en invierno (noviembre a abril) y 600 kWh en verano.

## Escenas y paneles

- **Disparador** _Cambio de periodo tarifario_: se dispara cuando cambia el periodo de la tarifa TOU o ULO; filtros por tarifa y nuevo periodo; variables: tarifa, periodo, periodo anterior, precio (¢/kWh).
- **Acción** _Leer la tarifa actual_: devuelve el periodo y precio actuales de una tarifa, el próximo periodo y los minutos hasta que empiece.
- **Widget** _Tarifas de Ontario_: precios y periodos TOU y ULO actuales y próximo cambio TOU.
