import { AuthService } from '../src/services/auth.service';
import { User, UserRole } from '../src/models/User';

describe('AuthService', () => {
  describe('hashPassword', () => {
    it('should hash password successfully', async () => {
      const password = 'TestPassword123';
      const hashedPassword = await AuthService.hashPassword(password);
      
      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(0);
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching passwords', async () => {
      const password = 'TestPassword123';
      const hashedPassword = await AuthService.hashPassword(password);
      
      const isMatch = await AuthService.comparePassword(password, hashedPassword);
      expect(isMatch).toBe(true);
    });

    it('should return false for non-matching passwords', async () => {
      const password = 'TestPassword123';
      const wrongPassword = 'WrongPassword123';
      const hashedPassword = await AuthService.hashPassword(password);
      
      const isMatch = await AuthService.comparePassword(wrongPassword, hashedPassword);
      expect(isMatch).toBe(false);
    });
  });

  describe('generateToken', () => {
    it('should generate JWT token', () => {
      const user: User = {
        userId: '123',
        email: 'test@example.com',
        password: 'hashed',
        role: UserRole.GUEST,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const token = AuthService.generateToken(user);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT has 3 parts
    });
  });

  describe('verifyToken', () => {
    it('should verify valid token', () => {
      const user: User = {
        userId: '123',
        email: 'test@example.com',
        password: 'hashed',
        role: UserRole.GUEST,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const token = AuthService.generateToken(user);
      const decoded = AuthService.verifyToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded.userId).toBe(user.userId);
      expect(decoded.email).toBe(user.email);
      expect(decoded.role).toBe(user.role);
    });

    it('should throw error for invalid token', () => {
      const invalidToken = 'invalid.token.here';
      
      expect(() => {
        AuthService.verifyToken(invalidToken);
      }).toThrow('Invalid or expired token');
    });
  });

  describe('extractToken', () => {
    it('should extract token from Bearer header', () => {
      const token = 'abc123xyz';
      const header = `Bearer ${token}`;
      
      const extracted = AuthService.extractToken(header);
      expect(extracted).toBe(token);
    });

    it('should return null for invalid header format', () => {
      expect(AuthService.extractToken('InvalidFormat')).toBeNull();
      expect(AuthService.extractToken('Basic abc123')).toBeNull();
      expect(AuthService.extractToken(undefined)).toBeNull();
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email formats', () => {
      expect(AuthService.isValidEmail('test@example.com')).toBe(true);
      expect(AuthService.isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(AuthService.isValidEmail('user+tag@example.com')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      expect(AuthService.isValidEmail('invalid')).toBe(false);
      expect(AuthService.isValidEmail('invalid@')).toBe(false);
      expect(AuthService.isValidEmail('@example.com')).toBe(false);
      expect(AuthService.isValidEmail('invalid@.com')).toBe(false);
    });
  });

  describe('isStrongPassword', () => {
    it('should accept strong passwords', () => {
      const result = AuthService.isStrongPassword('StrongPass123');
      expect(result.valid).toBe(true);
    });

    it('should reject password without uppercase', () => {
      const result = AuthService.isStrongPassword('weakpass123');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('uppercase');
    });

    it('should reject password without lowercase', () => {
      const result = AuthService.isStrongPassword('WEAKPASS123');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('lowercase');
    });

    it('should reject password without number', () => {
      const result = AuthService.isStrongPassword('WeakPassword');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('number');
    });

    it('should reject short password', () => {
      const result = AuthService.isStrongPassword('Pass1');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('8 characters');
    });
  });

  describe('sanitizeUser', () => {
    it('should remove password from user object', () => {
      const user: User = {
        userId: '123',
        email: 'test@example.com',
        password: 'hashed-password',
        role: UserRole.GUEST,
        firstName: 'John',
        lastName: 'Doe',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const sanitized = AuthService.sanitizeUser(user);
      
      expect(sanitized).toBeDefined();
      expect(sanitized.userId).toBe(user.userId);
      expect(sanitized.email).toBe(user.email);
      expect(sanitized.role).toBe(user.role);
      expect((sanitized as any).password).toBeUndefined();
    });
  });
});
