import logging

# Configure a basic logger for messaging
logger = logging.getLogger('messaging')
logger.setLevel(logging.INFO)

class MessagingService:
    @staticmethod
    def send_sms_confirmation(booking):
        """
        Placeholder for SMS confirmation. Removed as per user request.
        """
        return True

    @staticmethod
    def send_whatsapp_confirmation(booking):
        """
        Placeholder for WhatsApp confirmation. Removed as per user request.
        """
        return True
