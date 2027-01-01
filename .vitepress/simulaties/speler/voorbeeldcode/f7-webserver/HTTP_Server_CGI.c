void netCGI_ProcessData(uint8_t code, const char *data, uint32_t len) {
  char var[40];
  if (code != 0) {
    return;                       // geen formulierdata
  }
  P2 = 0;                         // alle leds uit, een leeg vakje komt niet mee
  do {
    data = netCGI_GetEnvVar(data, var, sizeof(var));
    if (strcmp(var, "led0=on") == 0) {
      P2 |= 0x01;
    }
  } while (data);
  LED_SetOut(P2);
}

uint32_t netCGI_Script(const char *env, char *buf, uint32_t buflen, uint32_t *pcgi) {
  uint32_t len = 0;
  switch (env[0]) {
    case 'z':                     // de letter na 'c' in button.cgi
      len = (uint32_t)sprintf(buf, &env[1], get_button() ? "checked" : "");
      break;
  }
  return len;
}
