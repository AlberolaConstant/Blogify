import { CustomAuthorizerHandler, CustomAuthorizerResult } from 'aws-lambda';
import { AuthService } from '../../services/auth.service';

export const handler: CustomAuthorizerHandler = async (event) => {
  try {
    // Extract token from Authorization header
    const token = AuthService.extractToken(event.authorizationToken);

    if (!token) {
      throw new Error('No token provided');
    }

    // Verify token
    const decoded = AuthService.verifyToken(token);

    // Generate policy
    const policy = generatePolicy(decoded.userId, 'Allow', event.methodArn, decoded);

    return policy;

  } catch (error: any) {
    console.error('Authorization error:', error);
    throw new Error('Unauthorized');
  }
};

/**
 * Generate IAM policy for API Gateway
 */
function generatePolicy(
  principalId: string,
  effect: 'Allow' | 'Deny',
  resource: string,
  context?: any
): CustomAuthorizerResult {
  const policy: CustomAuthorizerResult = {
    principalId,
    policyDocument: {
      Version: '2012-10-17',
      Statement: [
        {
          Action: 'execute-api:Invoke',
          Effect: effect,
          Resource: resource
        }
      ]
    }
  };

  if (context) {
    policy.context = {
      userId: context.userId,
      email: context.email,
      role: context.role
    };
  }

  return policy;
}
