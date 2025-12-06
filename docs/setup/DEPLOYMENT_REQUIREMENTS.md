# 🚀 SmartDiningOS - Deployment Requirements & Cloud Pricing

## 📋 Table of Contents
1. [Server Requirements](#server-requirements)
2. [Storage Requirements](#storage-requirements)
3. [Backup Strategy](#backup-strategy)
4. [Data Capacity Estimates](#data-capacity-estimates)
5. [Cloud Provider Options & Pricing](#cloud-provider-options--pricing)
6. [Recommended Configurations](#recommended-configurations)

---

## 🖥️ Server Requirements

### Minimum Requirements (Small Restaurant - 1-2 locations)

#### Application Server
- **CPU**: 2 vCPU cores
- **RAM**: 4 GB
- **Storage**: 20 GB SSD
- **Network**: 100 Mbps
- **OS**: Ubuntu 22.04 LTS / Debian 12

#### Database Server
- **CPU**: 2 vCPU cores
- **RAM**: 4 GB
- **Storage**: 50 GB SSD
- **Network**: 100 Mbps
- **Database**: PostgreSQL 13+

### Recommended Requirements (Medium Restaurant - 3-10 locations)

#### Application Server
- **CPU**: 4 vCPU cores
- **RAM**: 8 GB
- **Storage**: 40 GB SSD
- **Network**: 1 Gbps
- **OS**: Ubuntu 22.04 LTS / Debian 12

#### Database Server
- **CPU**: 4 vCPU cores
- **RAM**: 8 GB
- **Storage**: 100 GB SSD
- **Network**: 1 Gbps
- **Database**: PostgreSQL 14+

### High-Performance Requirements (Large Chain - 10+ locations)

#### Application Server
- **CPU**: 8 vCPU cores
- **RAM**: 16 GB
- **Storage**: 80 GB SSD
- **Network**: 10 Gbps
- **OS**: Ubuntu 22.04 LTS / Debian 12
- **Load Balancer**: Required

#### Database Server
- **CPU**: 8 vCPU cores
- **RAM**: 16 GB
- **Storage**: 500 GB SSD
- **Network**: 10 Gbps
- **Database**: PostgreSQL 14+ (with read replicas)
- **Backup Storage**: Separate volume

### Node.js Requirements
- **Node.js**: 20.x LTS (recommended) or 18.x minimum
- **npm**: 9.x or higher
- **Build Tools**: Required for native dependencies

---

## 💾 Storage Requirements

### Application Storage

#### Build Artifacts
- **Next.js Build**: ~200-500 MB
- **Node Modules**: ~300-500 MB
- **Static Assets**: ~50-200 MB
- **Total Application**: ~1-2 GB

#### Runtime Storage
- **Logs**: 1-5 GB/month (depending on traffic)
- **Temporary Files**: 500 MB - 2 GB
- **Cache**: 1-5 GB (Next.js cache, image optimization)

### Database Storage

#### Base Database Size
- **Empty Database**: ~50-100 MB (schema + indexes)
- **Per Restaurant**: ~10-50 MB
- **Per Menu Item**: ~5-10 KB
- **Per Order**: ~2-5 KB
- **Per Order Item**: ~1-2 KB

#### Estimated Growth (Per Month)
- **Small Restaurant** (100 orders/day):
  - Orders: ~3,000 orders/month × 5 KB = 15 MB
  - Order Items: ~9,000 items/month × 2 KB = 18 MB
  - **Total**: ~50-100 MB/month

- **Medium Restaurant** (500 orders/day):
  - Orders: ~15,000 orders/month × 5 KB = 75 MB
  - Order Items: ~45,000 items/month × 2 KB = 90 MB
  - **Total**: ~200-300 MB/month

- **Large Chain** (5,000 orders/day):
  - Orders: ~150,000 orders/month × 5 KB = 750 MB
  - Order Items: ~450,000 items/month × 2 KB = 900 MB
  - **Total**: ~2-3 GB/month

### Image Storage

#### Menu Item Images
- **Average Image Size**: 200-500 KB (optimized)
- **Per Restaurant**: 50-200 menu items
- **Storage per Restaurant**: 10-100 MB
- **With Cloudinary/CDN**: Minimal (external storage)

#### Restaurant Logos
- **Average Logo Size**: 50-200 KB
- **Per Restaurant**: 1 logo
- **Storage per Restaurant**: <1 MB

#### Uploaded Files
- **Location**: `/public/uploads/` or Cloudinary
- **Recommended**: Use Cloudinary/CDN (not local storage)
- **Local Storage Alternative**: 5-20 GB for image cache

### Total Storage Estimates

| Restaurant Size | Database (Year 1) | Images | Logs | Total (Year 1) |
|----------------|------------------|--------|------|----------------|
| Small (1-2)    | 1-2 GB           | 50 MB  | 5 GB | 10-15 GB       |
| Medium (3-10)  | 5-10 GB          | 500 MB | 20 GB| 30-40 GB       |
| Large (10+)    | 50-100 GB        | 5 GB   | 100 GB| 200-300 GB    |

---

## 🔄 Backup Strategy

### Minimum Backup Requirements

#### Database Backups
- **Frequency**: Daily automated backups
- **Retention**: 30 days minimum
- **Format**: PostgreSQL dump (.sql) or binary backups
- **Storage**: Separate from production database
- **Size**: ~2-3x database size (with compression)

#### Application Backups
- **Frequency**: Weekly (or on deployment)
- **Retention**: 4 weeks
- **Includes**: Environment variables, configuration files
- **Size**: <1 GB

#### Image/File Backups
- **If using local storage**: Daily backups
- **If using Cloudinary**: Automatic (handled by provider)
- **Retention**: 30 days

### Recommended Backup Strategy

#### Database
- **Full Backup**: Daily at 2 AM (low traffic)
- **Incremental Backup**: Every 6 hours
- **Point-in-Time Recovery**: Enable WAL archiving
- **Retention**: 
  - Daily: 30 days
  - Weekly: 12 weeks
  - Monthly: 12 months
- **Off-site Backup**: Weekly to different region/cloud

#### Backup Storage Calculation
- **Daily Backup Size**: Database size × 1.5 (compressed)
- **Monthly Storage**: Daily backup size × 30
- **Example** (10 GB database):
  - Daily backup: ~15 GB (compressed)
  - Monthly storage: ~450 GB
  - **Recommended**: 500 GB - 1 TB backup storage

### Backup Tools & Services

#### PostgreSQL Native
- **pg_dump**: Full database dumps
- **pg_basebackup**: Binary backups
- **WAL Archiving**: Continuous backup

#### Cloud Provider Solutions
- **AWS RDS**: Automated backups included
- **Google Cloud SQL**: Automated backups included
- **Azure Database**: Automated backups included
- **DigitalOcean**: Managed database backups
- **Vercel**: Automatic backups (if using Vercel Postgres)

#### Third-Party Tools
- **pgBackRest**: Advanced backup tool
- **Barman**: PostgreSQL backup and recovery
- **AWS Backup**: Cross-service backup solution

---

## 📊 Data Capacity Estimates

### Database Capacity Limits

#### PostgreSQL Limits
- **Maximum Database Size**: Unlimited (practical limit: 32 TB)
- **Maximum Table Size**: 32 TB
- **Maximum Rows per Table**: Unlimited (practical: billions)
- **Maximum Columns per Table**: 1,600

### Practical Capacity Estimates

#### Small Restaurant (1-2 locations)
- **Restaurants**: 1-2
- **Menu Items**: 50-200
- **Tables**: 10-50
- **Orders per Day**: 50-200
- **Orders per Year**: ~18,000-73,000
- **Database Size (Year 1)**: 1-2 GB
- **Database Size (Year 5)**: 5-10 GB

#### Medium Restaurant (3-10 locations)
- **Restaurants**: 3-10
- **Menu Items**: 150-2,000
- **Tables**: 30-500
- **Orders per Day**: 200-1,000
- **Orders per Year**: ~73,000-365,000
- **Database Size (Year 1)**: 5-10 GB
- **Database Size (Year 5)**: 25-50 GB

#### Large Chain (10+ locations)
- **Restaurants**: 10-100+
- **Menu Items**: 2,000-20,000+
- **Tables**: 500-5,000+
- **Orders per Day**: 1,000-10,000+
- **Orders per Year**: ~365,000-3,650,000+
- **Database Size (Year 1)**: 50-100 GB
- **Database Size (Year 5)**: 250-500 GB

### Data Retention Recommendations

#### Active Data (Hot Storage)
- **Orders**: 2-5 years
- **Payments**: 7 years (legal requirement in many regions)
- **Users**: Indefinite (with GDPR compliance)
- **Menu Items**: Indefinite

#### Archived Data (Cold Storage)
- **Orders > 2 years**: Archive to cheaper storage
- **Logs > 90 days**: Archive or delete
- **Backups > 1 year**: Move to cold storage

---

## ☁️ Cloud Provider Options & Pricing

### Option 1: Vercel (Recommended for Next.js)

#### Application Hosting
- **Hobby Plan**: $0/month
  - 100 GB bandwidth
  - Unlimited requests
  - Automatic SSL
  - **Limitation**: No custom server, serverless only

- **Pro Plan**: $20/month per user
  - 1 TB bandwidth
  - Unlimited requests
  - Team collaboration
  - Analytics

- **Enterprise**: Custom pricing
  - Dedicated support
  - SLA guarantees
  - Custom domains

#### Database (Vercel Postgres)
- **Hobby**: $0/month (512 MB storage, 60 hours compute)
- **Pro**: $20/month (256 GB storage, 400 hours compute)
- **Enterprise**: Custom pricing

**Total Cost (Small)**: $0-20/month  
**Total Cost (Medium)**: $20-40/month  
**Total Cost (Large)**: $100+/month

---

### Option 2: AWS (Amazon Web Services)

#### Application Server (EC2)
- **t3.small** (2 vCPU, 2 GB RAM): $15/month
- **t3.medium** (2 vCPU, 4 GB RAM): $30/month
- **t3.large** (2 vCPU, 8 GB RAM): $60/month
- **t3.xlarge** (4 vCPU, 16 GB RAM): $120/month

#### Database (RDS PostgreSQL)
- **db.t3.micro** (2 vCPU, 1 GB RAM, 20 GB): $15/month
- **db.t3.small** (2 vCPU, 2 GB RAM, 100 GB): $30/month
- **db.t3.medium** (2 vCPU, 4 GB RAM, 100 GB): $60/month
- **db.t3.large** (2 vCPU, 8 GB RAM, 100 GB): $120/month

#### Storage (EBS)
- **SSD (gp3)**: $0.08/GB/month
- **Backup Storage**: $0.095/GB/month

#### Additional Services
- **CloudFront CDN**: $0.085/GB (first 10 TB)
- **S3 Storage**: $0.023/GB/month
- **Data Transfer**: $0.09/GB (outbound)

**Total Cost (Small)**: $30-50/month  
**Total Cost (Medium)**: $100-200/month  
**Total Cost (Large)**: $500-1,000+/month

---

### Option 3: Google Cloud Platform (GCP)

#### Application Server (Compute Engine)
- **e2-small** (2 vCPU, 2 GB RAM): $12/month
- **e2-medium** (2 vCPU, 4 GB RAM): $24/month
- **e2-standard-2** (2 vCPU, 8 GB RAM): $48/month
- **e2-standard-4** (4 vCPU, 16 GB RAM): $96/month

#### Database (Cloud SQL PostgreSQL)
- **db-f1-micro** (shared, 0.6 GB RAM, 10 GB): $7/month
- **db-g1-small** (1 vCPU, 1.7 GB RAM, 10 GB): $25/month
- **db-n1-standard-1** (1 vCPU, 3.75 GB RAM, 10 GB): $50/month
- **db-n1-standard-2** (2 vCPU, 7.5 GB RAM, 10 GB): $100/month

#### Storage
- **Persistent Disk (SSD)**: $0.17/GB/month
- **Backup Storage**: $0.08/GB/month

**Total Cost (Small)**: $20-40/month  
**Total Cost (Medium)**: $80-150/month  
**Total Cost (Large)**: $400-800+/month

---

### Option 4: DigitalOcean

#### Application Server (Droplet)
- **Basic Droplet** (1 vCPU, 1 GB RAM, 25 GB SSD): $6/month
- **Basic Droplet** (2 vCPU, 4 GB RAM, 80 GB SSD): $24/month
- **Basic Droplet** (4 vCPU, 8 GB RAM, 160 GB SSD): $48/month
- **Basic Droplet** (8 vCPU, 16 GB RAM, 320 GB SSD): $96/month

#### Database (Managed Database)
- **db-s-1vcpu-1gb** (1 vCPU, 1 GB RAM, 10 GB): $15/month
- **db-s-1vcpu-2gb** (1 vCPU, 2 GB RAM, 25 GB): $30/month
- **db-s-2vcpu-4gb** (2 vCPU, 4 GB RAM, 115 GB): $60/month
- **db-s-4vcpu-8gb** (4 vCPU, 8 GB RAM, 230 GB): $120/month

#### Storage
- **Block Storage**: $0.10/GB/month
- **Backup Storage**: Included (7 days retention)

**Total Cost (Small)**: $20-40/month  
**Total Cost (Medium)**: $50-100/month  
**Total Cost (Large)**: $200-400+/month

---

### Option 5: Azure

#### Application Server (Virtual Machine)
- **B1s** (1 vCPU, 1 GB RAM): $10/month
- **B2s** (2 vCPU, 4 GB RAM): $40/month
- **B4ms** (4 vCPU, 16 GB RAM): $80/month

#### Database (Azure Database for PostgreSQL)
- **Basic Tier** (1 vCore, 2 GB RAM, 5 GB): $25/month
- **General Purpose** (2 vCore, 10 GB RAM, 100 GB): $150/month
- **General Purpose** (4 vCore, 20 GB RAM, 200 GB): $300/month

#### Storage
- **Managed Disk (SSD)**: $0.10/GB/month
- **Backup Storage**: $0.10/GB/month

**Total Cost (Small)**: $35-50/month  
**Total Cost (Medium)**: $150-250/month  
**Total Cost (Large)**: $500-1,000+/month

---

### Option 6: Railway

#### Application + Database
- **Hobby**: $5/month
  - $5 credit
  - 512 MB RAM
  - 1 GB storage

- **Pro**: $20/month
  - $20 credit
  - 8 GB RAM
  - 100 GB storage

- **Team**: Custom pricing

**Total Cost (Small)**: $5-20/month  
**Total Cost (Medium)**: $20-40/month  
**Total Cost (Large)**: $100+/month

---

### Option 7: Render

#### Application
- **Free**: $0/month (with limitations)
- **Starter**: $7/month (512 MB RAM)
- **Standard**: $25/month (2 GB RAM)

#### Database (PostgreSQL)
- **Free**: $0/month (90 days, 1 GB)
- **Starter**: $7/month (1 GB RAM, 10 GB storage)
- **Standard**: $20/month (2 GB RAM, 25 GB storage)
- **Pro**: $85/month (4 GB RAM, 100 GB storage)

**Total Cost (Small)**: $0-15/month  
**Total Cost (Medium)**: $30-50/month  
**Total Cost (Large)**: $150+/month

---

## 🎯 Recommended Configurations

### Small Restaurant (1-2 locations, <200 orders/day)

**Recommended**: DigitalOcean or Railway
- **Application**: 2 vCPU, 4 GB RAM, 40 GB SSD
- **Database**: 2 vCPU, 4 GB RAM, 50 GB SSD
- **Backup Storage**: 100 GB
- **CDN**: Cloudinary (free tier or $89/month)
- **Monthly Cost**: $40-60

**Alternative**: Vercel Pro + Vercel Postgres
- **Monthly Cost**: $40

---

### Medium Restaurant (3-10 locations, 200-1,000 orders/day)

**Recommended**: DigitalOcean or AWS
- **Application**: 4 vCPU, 8 GB RAM, 80 GB SSD
- **Database**: 4 vCPU, 8 GB RAM, 100 GB SSD
- **Backup Storage**: 500 GB
- **CDN**: Cloudinary Pro
- **Load Balancer**: Optional
- **Monthly Cost**: $100-200

**Alternative**: Vercel Enterprise + Vercel Postgres Pro
- **Monthly Cost**: $100-150

---

### Large Chain (10+ locations, 1,000+ orders/day)

**Recommended**: AWS or GCP
- **Application**: 8 vCPU, 16 GB RAM, 160 GB SSD (multiple instances)
- **Database**: 8 vCPU, 16 GB RAM, 500 GB SSD (with read replicas)
- **Backup Storage**: 2 TB
- **CDN**: CloudFront or Cloudflare
- **Load Balancer**: Required
- **Monitoring**: CloudWatch / Stackdriver
- **Monthly Cost**: $500-1,500

---

## 📝 Additional Considerations

### Image Storage (Cloudinary/CDN)
- **Free Tier**: 25 GB storage, 25 GB bandwidth
- **Advanced**: $89/month (100 GB storage, 100 GB bandwidth)
- **Enterprise**: Custom pricing

### Monitoring & Logging
- **Free Options**: Vercel Analytics, Sentry (free tier)
- **Paid Options**: Datadog ($15/host), New Relic ($25/month)

### SSL Certificates
- **Free**: Let's Encrypt (automatic with most providers)
- **Paid**: $50-200/year (if needed)

### Domain Name
- **Cost**: $10-15/year (.com domain)

### Email Service (for notifications)
- **SendGrid**: Free tier (100 emails/day)
- **AWS SES**: $0.10 per 1,000 emails
- **Mailgun**: $35/month (50,000 emails)

---

## 💡 Cost Optimization Tips

1. **Use Serverless**: Vercel/Railway for automatic scaling
2. **Image CDN**: Use Cloudinary instead of local storage
3. **Database Optimization**: Regular VACUUM, proper indexing
4. **Caching**: Implement Redis for frequently accessed data
5. **Archive Old Data**: Move old orders to cold storage
6. **Reserved Instances**: 1-3 year commitments (AWS/GCP) save 30-60%
7. **Auto-scaling**: Scale down during off-peak hours
8. **Backup Compression**: Use compressed backups to save storage

---

## 📞 Support & Resources

- **Vercel Documentation**: https://vercel.com/docs
- **AWS Pricing Calculator**: https://calculator.aws.amazon.com
- **Google Cloud Calculator**: https://cloud.google.com/products/calculator
- **DigitalOcean Pricing**: https://www.digitalocean.com/pricing

---

**Last Updated**: 2025-01-24  
**Note**: Prices are approximate and may vary by region and time. Always check current pricing on provider websites.

