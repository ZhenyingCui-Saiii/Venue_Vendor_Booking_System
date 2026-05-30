# Database Schema

**User**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| user\_id | INT IDENTITY(1,1) | PK |
| first\_name | NVARCHAR(50) | NOT NULL |
| last\_name | NVARCHAR(50) | NOT NULL |
| email | NVARCHAR(255) | NOT NULL, UNIQUE |
| password\_hash | NVARCHAR(255) | NOT NULL |
| phone | NVARCHAR(20) | NULL |
| role | NVARCHAR(20) | NOT NULL, CHECK IN hirer, vendor, admin |
| avatar\_url | NVARCHAR(500) | NULL |
| bio | NVARCHAR(MAX) | NULL |
| created\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |
| updated\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |
| is\_active | BIT | NOT NULL, DEFAULT 1 |

**Venue**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| venue\_id | INT IDENTITY(1,1) | PK |
| vendor\_id | INT | FK → User.user\_id, NOT NULL |
| name | NVARCHAR(150) | NOT NULL |
| description | NVARCHAR(MAX) | NOT NULL |
| address | NVARCHAR(255) | NOT NULL |
| latitude | DECIMAL(9,6) | NULL |
| longitude | DECIMAL(9,6) | NULL |
| capacity | INT | NOT NULL, CHECK capacity \> 0 |
| price\_per\_hour | DECIMAL(10,2) | NOT NULL, CHECK price\_per\_hour \>= 0 |
| image\_url | NVARCHAR(500) | NOT NULL |
| is\_featured | BIT | NOT NULL, DEFAULT 0 |
| is\_active | BIT | NOT NULL, DEFAULT 1 |
| created\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |
| updated\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

**VenueKeyword**
| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| keyword\_id | INT IDENTITY(1,1) | PK |
| venue\_id | INT | FK → Venue.venue\_id, NOT NULL  |
| keyword | NVARCHAR(50) | NOT NULL, UNIQUE(venue_id, keyword) |


**Booking**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| booking\_id | INT IDENTITY(1,1) | PK |
| hirer\_id | INT | FK → User.user\_id, NOT NULL  |
| venue\_id | INT | FK → Venue.venue\_id, NOT NULL |
| vendor\_id | INT | FK → User.user\_id, NOT NULL |
| event\_name | NVARCHAR(200) | NOT NULL |
| num\_guests | INT | NOT NULL, CHECK num\_guests \> 0 |
| start\_at | DATETIME2 | NOT NULL |
| end\_at | DATETIME2 | NOT NULL |
| hirer\_note | NVARCHAR(MAX) | NULL |
| total\_price | DECIMAL(10,2) | NOT NULL, CHECK total\_price \>= 0 |
| status | NVARCHAR(20) | NOT NULL, CHECK IN pending, confirmed, declined, cancelled, cancelled\_late |
| status\_changed\_at | DATETIME2 | NULL |
| cancelled\_at | DATETIME2 | NULL |
| created\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |
| updated\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

Checks:  
start\_at \< end\_at

**BlockedTimeslot**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| block\_id | INT IDENTITY(1,1) | PK |
| venue\_id | INT | FK → Venue.venue\_id, NOT NULL |
| start\_at | DATETIME2 | NOT NULL |
| end\_at | DATETIME2 | NOT NULL |
| reason | NVARCHAR(255) | NULL |
| created\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |
| updated\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

Checks:  
start\_at \< end\_at

**FavouriteVenue**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| favourite\_id | INT IDENTITY(1,1) | PK |
| hirer\_id | INT | FK → User.user\_id, NOT NULL |
| venue\_id | INT | FK → Venue.venue\_id, NOT NULL |
| rank\_order | INT | NOT NULL, CHECK rank\_order \> 0 |
| saved\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

Constraints:  
UNIQUE (hirer\_id, venue\_id)  
UNIQUE (hirer\_id, rank\_order)  
**ComplianceDocument**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| document\_id | INT IDENTITY(1,1) | PK |
| hirer\_id | INT | FK → User.user\_id, NOT NULL |
| document\_type | NVARCHAR(50) | NOT NULL |
| file\_name | NVARCHAR(255) | NOT NULL |
| mime\_type | NVARCHAR(100) | NOT NULL |
| size\_bytes | INT | NOT NULL, CHECK size\_bytes \> 0 |
| file\_data | VARBINARY(MAX) | NOT NULL |
| score | INT | NOT NULL, CHECK score BETWEEN 0 AND 100 |
| required | BIT | NOT NULL, DEFAULT 0 |
| verified | BIT | NOT NULL, DEFAULT 0 |
| uploaded\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

**HirerRating**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| rating\_id | INT IDENTITY(1,1) | PK |
| booking\_id | INT | FK → Booking.booking\_id, NOT NULL, UNIQUE |
| rating | TINYINT | NOT NULL, CHECK rating BETWEEN 0 AND 5 |
| comment | NVARCHAR(MAX) | NULL |
| created\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

**VenueReview**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| review\_id | INT IDENTITY(1,1) | PK |
| booking\_id | INT | FK → Booking.booking\_id, NOT NULL, UNIQUE |
| rating | TINYINT | NOT NULL, CHECK rating BETWEEN 0 AND 5 |
| comment | NVARCHAR(MAX) | NULL |
| created\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

**VendorComment**

| Field | Type | Key / Constraint |
| :---- | :---- | :---- |
| comment\_id | INT IDENTITY(1,1) | PK |
| booking\_id | INT | FK → Booking.booking\_id, NOT NULL |
| text | NVARCHAR(MAX) | NOT NULL |
| created\_at | DATETIME2 | NOT NULL, DEFAULT SYSDATETIME() |

