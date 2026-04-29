# Security Specification - RestoMenu CRM

## Data Invariants
1. A restaurant must have an owner ID matching the creator's UID.
2. Categories and Dishes must belong to a valid restaurant owned by the requester for write operations.
3. Orders must be linked to a valid restaurant.
4. Prices must be non-negative.
5. Promotional prices must be less than or equal to the original price.

## Dirty Dozen Payloads (Potential Attacks)
1. **Identity Spoofing**: Attempt to create a restaurant with another user's UID as `ownerId`.
2. **Category Hijacking**: Attempt to create a category for a restaurant the user doesn't own.
3. **Dish Price Injection**: Negative price for a dish.
4. **Promotion Bypass**: Setting `isOnSale` to true with a `discountedPrice` higher than `price`.
5. **Unauthorized Menu Deletion**: Someone deleting dishes from a restaurant they don't own.
6. **Order Tampering**: A customer trying to update the status of their order to 'completed' without authorization.
7. **Phantom Orders**: Creating an order for a non-existent restaurant.
8. **ID Poisoning**: Using a 2KB string as a restaurant ID.
9. **Field Injection**: Adding an `isAdmin: true` field to a restaurant document.
10. **Shadow Category**: Creating a category without a `restaurantId`.
11. **Bulk Read Attack**: Trying to list all orders from all restaurants.
12. **Metadata Bypass**: Overwriting `createdAt` with a past date.

## Test Runner (Conceptual)
All the above payloads must return `PERMISSION_DENIED` through the generated rules.
