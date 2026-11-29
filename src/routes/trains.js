import { getDb } from '../db/connect.js';

const trainsPage = (req, res) => {
    res.render('trains', { title: 'Trains' });
};

// Fields that clients are allowed to use for sorting.
const allowedSortFields = [
    'name',
    'operator',
    'type',
    'maxSpeedKmh',
    'capacity',
    'powerSource'
];

// Escape special characters before using user input in a regular expression.
const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Read and validate optional text query parameters.
const getTextParameter = (value, parameterName, maxLength = 100) => {
    if (value === undefined) {
        return { value: '', error: null };
    }

    if (typeof value !== 'string') {
        return {
            value: '',
            error: `${parameterName} must be a single text value.`
        };
    }

    const trimmedValue = value.trim();

    if (trimmedValue.length > maxLength) {
        return {
            value: '',
            error: `${parameterName} cannot exceed ${maxLength} characters.`
        };
    }

    return { value: trimmedValue, error: null };
};

/**
 * @swagger
 * /api/trains:
 *   get:
 *     summary: Search, filter, sort, and paginate trains
 *     description: Returns trains with optional text search, exact-match filters, sorting, and pagination.
 *     tags:
 *       - Trains
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *           maxLength: 100
 *         description: General text search across train name, operator, type, and description.
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Exact-match filter for train type.
 *       - in: query
 *         name: operator
 *         schema:
 *           type: string
 *         description: Exact-match filter for train operator.
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [name, operator, type, maxSpeedKmh, capacity, powerSource]
 *           default: name
 *         description: Field used to sort the results.
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *         description: Sort direction.
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number to retrieve.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of trains per page.
 *     responses:
 *       200:
 *         description: Successfully retrieved matching trains.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 trains:
 *                   type: array
 *                   items:
 *                     type: object
 *                     description: Train information.
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     totalItems:
 *                       type: integer
 *                     currentPage:
 *                       type: integer
 *                     itemsPerPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                 query:
 *                   type: object
 *                   properties:
 *                     q:
 *                       type: string
 *                     type:
 *                       type: string
 *                     operator:
 *                       type: string
 *                     sort:
 *                       type: string
 *                     order:
 *                       type: string
 *       400:
 *         description: Invalid query parameter.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
const trainsApi = async (req, res, next) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                error: 'Page must be a positive integer and limit must be between 1 and 100.'
            });
        }

        const qResult = getTextParameter(req.query.q, 'q');
        const typeResult = getTextParameter(req.query.type, 'type');
        const operatorResult = getTextParameter(
            req.query.operator,
            'operator'
        );

        const textErrors = [
            qResult.error,
            typeResult.error,
            operatorResult.error
        ].filter(Boolean);

        if (textErrors.length > 0) {
            return res.status(400).json({
                error: textErrors.join(' ')
            });
        }

        const q = qResult.value;
        const type = typeResult.value;
        const operator = operatorResult.value;

        const sort = req.query.sort ?? 'name';
        const order = req.query.order ?? 'asc';

        if (
            typeof sort !== 'string' ||
            !allowedSortFields.includes(sort)
        ) {
            return res.status(400).json({
                error: `Invalid sort field. Allowed fields: ${allowedSortFields.join(', ')}.`
            });
        }

        if (
            typeof order !== 'string' ||
            !['asc', 'desc'].includes(order)
        ) {
            return res.status(400).json({
                error: 'Order must be either asc or desc.'
            });
        }

        const filter = {};

        if (q) {
            const searchRegex = new RegExp(escapeRegex(q), 'i');

            filter.$or = [
                { name: searchRegex },
                { operator: searchRegex },
                { type: searchRegex },
                { description: searchRegex }
            ];
        }

        if (type) {
            filter.type = type;
        }

        if (operator) {
            filter.operator = operator;
        }

        const collection = getDb().collection('trains');

        // Count only the records that match the search and filters.
        const totalItems = await collection.countDocuments(filter);
        const totalPages = Math.ceil(totalItems / limit);
        const skip = (page - 1) * limit;

        const sortDirection = order === 'asc' ? 1 : -1;
        const sortOptions = { [sort]: sortDirection };

        const trains = await collection
            .find(filter)
            .sort(sortOptions)
            .skip(skip)
            .limit(limit)
            .toArray();

        return res.json({
            trains,
            pagination: {
                totalItems,
                currentPage: page,
                itemsPerPage: limit,
                totalPages
            },
            query: {
                q,
                type,
                operator,
                sort,
                order
            }
        });
    } catch (error) {
        return next(error);
    }
};

export { trainsApi, trainsPage };
