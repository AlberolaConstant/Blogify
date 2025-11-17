import { DynamoDB } from 'aws-sdk';

const dynamodb = new DynamoDB.DocumentClient();

export class DynamoDBService {
  /**
   * Get item from DynamoDB table
   */
  static async getItem(tableName: string, key: any): Promise<any> {
    const params = {
      TableName: tableName,
      Key: key
    };

    const result = await dynamodb.get(params).promise();
    return result.Item;
  }

  /**
   * Put item into DynamoDB table
   */
  static async putItem(tableName: string, item: any): Promise<void> {
    const params = {
      TableName: tableName,
      Item: item
    };

    await dynamodb.put(params).promise();
  }

  /**
   * Update item in DynamoDB table
   */
  static async updateItem(
    tableName: string,
    key: any,
    updateExpression: string,
    expressionAttributeNames: any,
    expressionAttributeValues: any
  ): Promise<any> {
    const params = {
      TableName: tableName,
      Key: key,
      UpdateExpression: updateExpression,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    };

    const result = await dynamodb.update(params).promise();
    return result.Attributes;
  }

  /**
   * Delete item from DynamoDB table
   */
  static async deleteItem(tableName: string, key: any): Promise<void> {
    const params = {
      TableName: tableName,
      Key: key
    };

    await dynamodb.delete(params).promise();
  }

  /**
   * Query items from DynamoDB table
   */
  static async query(
    tableName: string,
    keyConditionExpression: string,
    expressionAttributeNames?: any,
    expressionAttributeValues?: any,
    indexName?: string,
    limit?: number,
    exclusiveStartKey?: any,
    scanIndexForward: boolean = false
  ): Promise<{ items: any[]; lastEvaluatedKey?: any }> {
    const params: any = {
      TableName: tableName,
      KeyConditionExpression: keyConditionExpression,
      ScanIndexForward: scanIndexForward
    };

    if (expressionAttributeNames) {
      params.ExpressionAttributeNames = expressionAttributeNames;
    }

    if (expressionAttributeValues) {
      params.ExpressionAttributeValues = expressionAttributeValues;
    }

    if (indexName) {
      params.IndexName = indexName;
    }

    if (limit) {
      params.Limit = limit;
    }

    if (exclusiveStartKey) {
      params.ExclusiveStartKey = exclusiveStartKey;
    }

    const result = await dynamodb.query(params).promise();
    return {
      items: result.Items || [],
      lastEvaluatedKey: result.LastEvaluatedKey
    };
  }

  /**
   * Scan items from DynamoDB table
   */
  static async scan(
    tableName: string,
    filterExpression?: string,
    expressionAttributeNames?: any,
    expressionAttributeValues?: any,
    limit?: number,
    exclusiveStartKey?: any
  ): Promise<{ items: any[]; lastEvaluatedKey?: any }> {
    const params: any = {
      TableName: tableName
    };

    if (filterExpression) {
      params.FilterExpression = filterExpression;
    }

    if (expressionAttributeNames) {
      params.ExpressionAttributeNames = expressionAttributeNames;
    }

    if (expressionAttributeValues) {
      params.ExpressionAttributeValues = expressionAttributeValues;
    }

    if (limit) {
      params.Limit = limit;
    }

    if (exclusiveStartKey) {
      params.ExclusiveStartKey = exclusiveStartKey;
    }

    const result = await dynamodb.scan(params).promise();
    return {
      items: result.Items || [],
      lastEvaluatedKey: result.LastEvaluatedKey
    };
  }
}
