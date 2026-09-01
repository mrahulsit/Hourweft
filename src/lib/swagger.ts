export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'WorkLog API',
    version: '1.0.0',
    description:
      'REST API for the WorkLog timesheet tracker. Registration, login, daily time entries, monthly timesheets, dashboard analytics and exports.',
  },
  servers: [{ url: '/', description: 'Current host' }],
  tags: [
    { name: 'Auth', description: 'Registration, login, password reset and profile' },
    { name: 'Entries', description: 'Daily work entries' },
    { name: 'Dashboard', description: 'Monthly analytics' },
    { name: 'Projects', description: 'Project autocomplete suggestions' },
    { name: 'Settings', description: 'User settings & timezone list' },
    { name: 'Export', description: 'Excel / PDF exports' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string', nullable: true },
          image: { type: 'string', nullable: true, description: 'Base64 data-URL avatar' },
          securityQuestion: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'JWT (never expires — cleared on sign out)' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      Error: {
        type: 'object',
        properties: { error: { type: 'string' } },
      },
      WorkEntry: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          userId: { type: 'string' },
          workDate: { type: 'string', format: 'date' },
          project: { type: 'string' },
          category: { type: 'string' },
          description: { type: 'string' },
          hours: { type: 'number' },
          startTime: { type: 'string', format: 'time', nullable: true, description: 'HH:mm start time (24h)' },
          endTime: { type: 'string', format: 'time', nullable: true, description: 'HH:mm end time (24h)' },
          remarks: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      EntryInput: {
        type: 'object',
        required: ['workDate', 'project', 'description', 'hours'],
        properties: {
          workDate: { type: 'string', format: 'date', example: '2026-09-01' },
          project: { type: 'string' },
          category: { type: 'string', default: 'Other' },
          description: { type: 'string' },
          hours: { type: 'number', minimum: 0.25, maximum: 24 },
          startTime: { type: 'string', format: 'time', example: '09:30', description: 'Optional HH:mm start' },
          endTime: { type: 'string', format: 'time', example: '11:00', description: 'Optional HH:mm end' },
          remarks: { type: 'string', nullable: true },
        },
      },
      UserSettings: {
        type: 'object',
        properties: {
          employeeName: { type: 'string' },
          defaultProject: { type: 'string' },
          timezone: { type: 'string' },
          standardHours: { type: 'number' },
          theme: { type: 'string', enum: ['light', 'dark', 'system'], description: 'UI theme preference' },
        },
      },
      DashboardStats: {
        type: 'object',
        properties: {
          month: { type: 'string' },
          totalHours: { type: 'number' },
          daysLogged: { type: 'number' },
          entryCount: { type: 'number' },
          missingWeekdays: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Auth'],
        summary: 'Health check',
        responses: {
          200: {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Create a new account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password', 'securityQuestion', 'securityAnswer'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 6 },
                  name: { type: 'string' },
                  image: { type: 'string', nullable: true, description: 'Base64 data-URL avatar' },
                  securityQuestion: { type: 'string' },
                  securityAnswer: { type: 'string', minLength: 2 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Created',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } },
          },
          400: {
            description: 'Validation error',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          409: {
            description: 'Email already registered',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Signed in',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } },
          },
          401: {
            description: 'Invalid credentials',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Get the security question for an email',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: { email: { type: 'string', format: 'email' } },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Security question',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { question: { type: 'string' } },
                },
              },
            },
          },
          404: {
            description: 'No account found',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/forgot-password/verify': {
      post: {
        tags: ['Auth'],
        summary: 'Verify the security answer and receive a reset token (expires in 15 minutes)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'answer'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  answer: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Answer verified',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { resetToken: { type: 'string' } },
                },
              },
            },
          },
          403: {
            description: 'Incorrect answer',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Reset the password using a verified reset token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'resetToken', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  resetToken: { type: 'string' },
                  password: { type: 'string', minLength: 6 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Password updated',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { success: { type: 'boolean' } } },
              },
            },
          },
          403: {
            description: 'Invalid or expired reset session',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Get the current user',
        responses: {
          200: {
            description: 'Current user',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { user: { $ref: '#/components/schemas/User' } },
                },
              },
            },
          },
          401: {
            description: 'Unauthorized',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
      put: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Update the current user (name and/or avatar image)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', description: 'Display name' },
                  image: { type: 'string', nullable: true, description: 'Base64 data-URL avatar' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Updated user',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { user: { $ref: '#/components/schemas/User' } },
                },
              },
            },
          },
          400: {
            description: 'Invalid input',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/password': {
      put: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Change the current user password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['currentPassword', 'newPassword'],
                properties: {
                  currentPassword: { type: 'string', format: 'password' },
                  newPassword: { type: 'string', format: 'password', minLength: 6 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Password changed',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { success: { type: 'boolean' } },
                },
              },
            },
          },
          400: {
            description: 'Invalid input',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          403: {
            description: 'Current password is incorrect',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/avatar': {
      put: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Update the profile avatar',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: { image: { type: 'string', nullable: true, description: 'Base64 data-URL avatar' } },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Avatar updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    image: { type: 'string', nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/entries': {
      get: {
        tags: ['Entries'],
        security: [{ bearerAuth: [] }],
        summary: 'List work entries for a month',
        parameters: [
          { in: 'query', name: 'month', schema: { type: 'integer', minimum: 1, maximum: 12 }, required: true },
          { in: 'query', name: 'year', schema: { type: 'integer' }, required: true },
        ],
        responses: {
          200: {
            description: 'Entries grouped by day',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    entries: { type: 'array', items: { $ref: '#/components/schemas/WorkEntry' } },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Entries'],
        security: [{ bearerAuth: [] }],
        summary: 'Create a work entry',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/EntryInput' } },
          },
        },
        responses: {
          201: {
            description: 'Created',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { entry: { $ref: '#/components/schemas/WorkEntry' } } },
              },
            },
          },
        },
      },
    },
    '/api/entries/today': {
      get: {
        tags: ['Entries'],
        security: [{ bearerAuth: [] }],
        summary: 'List today’s work entries',
        responses: {
          200: {
            description: 'Today’s entries',
          },
        },
      },
    },
    '/api/entries/{id}': {
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
      put: {
        tags: ['Entries'],
        security: [{ bearerAuth: [] }],
        summary: 'Update a work entry',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/EntryInput' } },
          },
        },
        responses: {
          200: {
            description: 'Updated',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { entry: { $ref: '#/components/schemas/WorkEntry' } } },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Entries'],
        security: [{ bearerAuth: [] }],
        summary: 'Delete a work entry',
        responses: {
          200: {
            description: 'Deleted',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { success: { type: 'boolean' } } },
              },
            },
          },
        },
      },
    },
    '/api/entries/{id}/duplicate': {
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
      post: {
        tags: ['Entries'],
        security: [{ bearerAuth: [] }],
        summary: 'Duplicate a work entry',
        responses: {
          201: {
            description: 'Duplicated',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { entry: { $ref: '#/components/schemas/WorkEntry' } } },
              },
            },
          },
        },
      },
    },
    '/api/dashboard': {
      get: {
        tags: ['Dashboard'],
        security: [{ bearerAuth: [] }],
        summary: 'Monthly dashboard statistics',
        parameters: [
          { in: 'query', name: 'month', schema: { type: 'integer', minimum: 1, maximum: 12 }, required: true },
          { in: 'query', name: 'year', schema: { type: 'integer' }, required: true },
        ],
        responses: {
          200: {
            description: 'Stats',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/DashboardStats' } },
            },
          },
        },
      },
    },
    '/api/projects': {
      get: {
        tags: ['Projects'],
        security: [{ bearerAuth: [] }],
        summary: 'Project name suggestions',
        parameters: [{ in: 'query', name: 'q', schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'Matching project names',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { projects: { type: 'array', items: { type: 'string' } } },
                },
              },
            },
          },
        },
      },
    },
    '/api/settings': {
      get: {
        tags: ['Settings'],
        security: [{ bearerAuth: [] }],
        summary: 'Read the current user’s settings',
        responses: {
          200: {
            description: 'Settings + timezone list',
          },
        },
      },
      put: {
        tags: ['Settings'],
        security: [{ bearerAuth: [] }],
        summary: 'Update settings',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UserSettings' } },
          },
        },
        responses: {
          200: {
            description: 'Updated settings',
          },
        },
      },
    },
  },
} as const;