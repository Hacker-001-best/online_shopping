import serial
import time

class ATModem:
    def __init__(self, port="/dev/ttyUSB0", baudrate=9600, timeout=5):
        self.port = port
        self.baudrate = baudrate
        self.timeout = timeout
        self.ser = None

    def open(self):
        self.ser = serial.Serial(self.port, self.baudrate, timeout=self.timeout)
        time.sleep(2)

    def close(self):
        if self.ser and self.ser.is_open:
            self.ser.close()

    def send_cmd(self, cmd, wait=1):
        self.ser.write((cmd + '\r').encode())
        time.sleep(wait)
        resp = self.ser.read_all().decode(errors='ignore')
        return resp.strip()

    def send_sms(self, phone_number, message):
        try:
            self.open()

            # Проверка связи с модемом
            if "OK" not in self.send_cmd("AT"):
                raise Exception("Модем не отвечает")

            # Установка текстового режима SMS
            if "OK" not in self.send_cmd("AT+CMGF=1"):
                raise Exception("Не удалось установить текстовый режим")

            # Подготовка к отправке SMS
            self.ser.write(('AT+CMGS="{}"\r'.format(phone_number)).encode())
            time.sleep(1)

            # Ожидание приглашения '>'
            prompt = ""
            start_time = time.time()
            while time.time() - start_time < 5:
                prompt = self.ser.read(1).decode(errors='ignore')
                if prompt == '>':
                    break

            if prompt != '>':
                raise Exception("Не получено приглашение '>' от модема")

            # Отправка текста и Ctrl+Z
            self.ser.write((message + chr(26)).encode())
            time.sleep(5)

            response = self.ser.read_all().decode(errors='ignore')

            if "+CMGS:" in response and "OK" in response:
                return True
            else:
                raise Exception(f"Ошибка при отправке SMS: {response}")

        finally:
            self.close()

    def __enter__(self):
        self.open()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.close()