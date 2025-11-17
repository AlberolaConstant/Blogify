import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDBService } from '../../services/dynamodb.service';
import { AuthService } from '../../services/auth.service';
import { ResponseUtil } from '../../utils/response';
import { validate, loginSchema } from '../../utils/validators';
import { User } from '../../models/User';

const USERS_TABLE = process.env.USERS_TABLE!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Parse request body
    const body = JSON.parse(event.body || '{}');

    // Validate input
    const { error, value } = validate(loginSchema, body);
    if (error) {
      return ResponseUtil.badRequest(error);
    }

    const { email, password } = value;

    // Find user by email
    const result = await DynamoDBService.query(
      USERS_TABLE,
      '#email = :email',
      { '#email': 'email' },
      { ':email': email },
      'EmailIndex'
    );

    if (result.items.length === 0) {
      return ResponseUtil.unauthorized('Invalid email or password');
    }

    const user = result.items[0] as User;

    // Verify password
    const isPasswordValid = await AuthService.comparePassword(password, user.password);
    if (!isPasswordValid) {
      return ResponseUtil.unauthorized('Invalid email or password');
    }

    // Generate token
    const token = AuthService.generateToken(user);

    // Return response without password
    const userResponse = AuthService.sanitizeUser(user);

    return ResponseUtil.success({
      token,
      user: userResponse
    });

  } catch (error: any) {
    console.error('Login error:', error);
    return ResponseUtil.internalServerError('Failed to login', error.message);
  }
};
