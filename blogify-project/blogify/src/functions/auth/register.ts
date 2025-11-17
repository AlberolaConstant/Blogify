import { APIGatewayProxyHandler } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBService } from '../../services/dynamodb.service';
import { AuthService } from '../../services/auth.service';
import { ResponseUtil } from '../../utils/response';
import { validate, registerSchema } from '../../utils/validators';
import { User, UserRole } from '../../models/User';

const USERS_TABLE = process.env.USERS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Parse request body
    const body = JSON.parse(event.body || '{}');

    // Validate input
    const { error, value } = validate(registerSchema, body);
    if (error) {
      return ResponseUtil.badRequest(error);
    }

    const { email, password, firstName, lastName, role } = value;

    // Check if user already exists
    const existingUsers = await DynamoDBService.query(
      USERS_TABLE,
      '#email = :email',
      { '#email': 'email' },
      { ':email': email },
      'EmailIndex'
    );

    if (existingUsers.items.length > 0) {
      return ResponseUtil.conflict('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await AuthService.hashPassword(password);

    // Create user
    const now = new Date().toISOString();
    const user: User = {
      userId: uuidv4(),
      email,
      password: hashedPassword,
      role: role || UserRole.GUEST,
      firstName,
      lastName,
      createdAt: now,
      updatedAt: now
    };

    // Save to DynamoDB
    await DynamoDBService.putItem(USERS_TABLE, user);

    // Generate token
    const token = AuthService.generateToken(user);

    // Return response without password
    const userResponse = AuthService.sanitizeUser(user);

    return ResponseUtil.created({
      token,
      user: userResponse
    });

  } catch (error: any) {
    console.error('Register error:', error);
    return ResponseUtil.internalServerError('Failed to register user', error.message);
  }
};
