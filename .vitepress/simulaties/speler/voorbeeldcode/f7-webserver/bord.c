void LED_SetOut(uint32_t waarde) {
  HAL_GPIO_WritePin(GPIOI, GPIO_PIN_1, (waarde & 0x01) ? GPIO_PIN_SET : GPIO_PIN_RESET);
}

uint32_t get_button(void) {
  return HAL_GPIO_ReadPin(GPIOI, GPIO_PIN_11) == GPIO_PIN_SET;
}
