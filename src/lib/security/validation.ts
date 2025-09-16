// Security and validation utilities

export class SecurityValidator {
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validateUsername(username: string): boolean {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  }

  static validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  }

  static validateMessageContent(content: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!content || content.trim().length === 0) {
      errors.push('Message content cannot be empty');
    }
    
    if (content.length > 10000) {
      errors.push('Message content is too long (max 10,000 characters)');
    }
    
    // Check for potential XSS
    if (/<script/i.test(content)) {
      errors.push('Message contains potentially harmful content');
    }
    
    // Check for SQL injection patterns
    if (/(union|select|insert|update|delete|drop|create|alter)/i.test(content)) {
      errors.push('Message contains potentially harmful content');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateFileUpload(file: File): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (file.size > maxSize) {
      errors.push('File size must be less than 10MB');
    }
    
    if (!allowedTypes.includes(file.type)) {
      errors.push('File type not allowed');
    }
    
    // Check file extension
    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'txt', 'doc', 'docx'];
    
    if (extension && !allowedExtensions.includes(extension)) {
      errors.push('File extension not allowed');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  static validatePhoneNumber(phone: string): boolean {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }

  static escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  static unescapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&quot;': '"',
      '&#039;': "'"
    };
    
    return text.replace(/&(amp|lt|gt|quot|#039);/g, (m) => map[m]);
  }
}

export class RateLimiter {
  private static limits: Map<string, { count: number; resetTime: number }> = new Map();

  static checkLimit(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const limit = this.limits.get(key);

    if (!limit || now > limit.resetTime) {
      this.limits.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }

    if (limit.count >= maxRequests) {
      return false;
    }

    limit.count++;
    return true;
  }

  static getRemainingTime(key: string): number {
    const limit = this.limits.get(key);
    if (!limit) return 0;
    
    return Math.max(0, limit.resetTime - Date.now());
  }

  static resetLimit(key: string): void {
    this.limits.delete(key);
  }
}

export class CSRFProtection {
  private static tokens: Map<string, string> = new Map();

  static generateToken(userId: string): string {
    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    this.tokens.set(userId, token);
    return token;
  }

  static validateToken(userId: string, token: string): boolean {
    const storedToken = this.tokens.get(userId);
    return storedToken === token;
  }

  static invalidateToken(userId: string): void {
    this.tokens.delete(userId);
  }
}

export class InputSanitizer {
  static sanitizeMessage(message: string): string {
    return message
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
      .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
      .replace(/<link\b[^<]*(?:(?!<\/link>)<[^<]*)*<\/link>/gi, '')
      .replace(/<meta\b[^<]*(?:(?!<\/meta>)<[^<]*)*<\/meta>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/vbscript:/gi, '')
      .replace(/onload=/gi, '')
      .replace(/onerror=/gi, '')
      .replace(/onclick=/gi, '')
      .replace(/onmouseover=/gi, '')
      .replace(/onfocus=/gi, '')
      .replace(/onblur=/gi, '')
      .replace(/onchange=/gi, '')
      .replace(/onsubmit=/gi, '')
      .replace(/onreset=/gi, '')
      .replace(/onselect=/gi, '')
      .replace(/onkeydown=/gi, '')
      .replace(/onkeyup=/gi, '')
      .replace(/onkeypress=/gi, '');
  }

  static sanitizeHtml(html: string): string {
    const allowedTags = ['b', 'i', 'u', 'strong', 'em', 'br', 'p', 'div', 'span'];
    const allowedAttributes = ['class', 'id'];
    
    // This is a simplified version. In production, use a library like DOMPurify
    return html.replace(/<(?![\/]?(?:b|i|u|strong|em|br|p|div|span))[^>]*>/gi, '');
  }
}
