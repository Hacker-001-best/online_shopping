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
        print(f"→ {cmd}\n← {resp.strip()}\n")
        return resp.strip()

    def send_sms(self, phone_number, message):
        try:
            self.open()

            # Проверка модема
            if "OK" not in self.send_cmd("AT"):
                raise Exception("Модем не отвечает")

            # Текстовый режим SMS
            if "OK" not in self.send_cmd("AT+CMGF=1"):
                raise Exception("Не удалось установить текстовый режим")

            # Установка SMSC (можно опустить, если уже установлено)
            # self.send_cmd('AT+CSCA="+99365999996"')

            # Установка кодировки символов (GSM — ASCII)
            if "OK" not in self.send_cmd('AT+CSCS="GSM"'):
                raise Exception("Не удалось установить кодировку символов")

            # Подготовка к отправке SMS
            self.ser.write(('AT+CMGS="{}"\r'.format(phone_number)).encode())
            time.sleep(1)

            # Ожидание символа '>'
            prompt = ""
            start_time = time.time()
            while time.time() - start_time < 5:
                prompt = self.ser.read(1).decode(errors='ignore')
                if prompt == '>':
                    print("← Получено приглашение '>' — отправка текста...")
                    break

            if prompt != '>':
                raise Exception("Не получено приглашение '>' от модема")

            # Отправка текста и Ctrl+Z
            self.ser.write((message + chr(26)).encode())  # Ctrl+Z
            print("→ Сообщение отправлено, ожидаем ответ...\n")
            time.sleep(10)

            # Чтение ответа
            response = self.ser.read_all().decode(errors='ignore')
            print("← Ответ модема:\n", response.strip())
            if "+CMGS:" in response and "OK" in response:
                print("✅ SMS отправлено успешно")
                return True
            else:
                raise Exception("❌ Ошибка при отправке SMS")

        finally:
            self.close()

if __name__ == "__main__":
    modem = ATModem("/dev/ttyUSB0")
    modem.send_sms("+99362473942", "test message")
