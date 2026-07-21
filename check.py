import serial
import time

class ModemChecker:
    def __init__(self, port="/dev/ttyUSB0", baudrate=9600, timeout=2):
        self.port = port
        self.baudrate = baudrate
        self.timeout = timeout
        self.ser = None

    def open(self):
        self.ser = serial.Serial(self.port, self.baudrate, timeout=self.timeout)
        time.sleep(2)  # ждём готовность порта

    def close(self):
        if self.ser and self.ser.is_open:
            self.ser.close()

    def send_command(self, cmd, delay=1):
        self.ser.write((cmd + "\r").encode())
        time.sleep(delay)
        response = self.ser.read_all().decode(errors="ignore").strip()
        return response

    def check(self):
        try:
            self.open()
            print("Отправка команды AT...")
            resp = self.send_command("AT")
            print("Ответ:", resp)
            if "OK" not in resp:
                print("Модем не отвечает на AT")
                return

            print("\nПроверка регистрации в сети (AT+CREG?)...")
            resp = self.send_command("AT+CREG?")
            print("Ответ:", resp)
            if ",1" in resp or ",5" in resp:
                print("Модем зарегистрирован в сети")
            else:
                print("Модем НЕ зарегистрирован в сети")

            print("\nЗапрос номера SMSC (AT+CSCA?)...")
            resp = self.send_command("AT+CSCA?")
            print("Ответ:", resp)
            if "+CSCA:" in resp:
                print("Текущий SMSC:", resp.split('"')[1])
            else:
                print("Не удалось получить SMSC")

            print("\nПроверка уровня сигнала (AT+CSQ)...")
            resp = self.send_command("AT+CSQ")
            print("Ответ:", resp)
            if "+CSQ:" in resp:
                parts = resp.split()
                if len(parts) > 1:
                    rssi = parts[1].split(",")[0]
                    print("RSSI уровень сигнала:", rssi)
                    if rssi == '99':
                        print("Уровень сигнала неизвестен или недоступен")
            else:
                print("Не удалось получить уровень сигнала")

        except Exception as e:
            print("Ошибка:", e)
        finally:
            self.close()

if __name__ == "__main__":
    modem = ModemChecker(port="/dev/ttyUSB0")
    modem.check()
