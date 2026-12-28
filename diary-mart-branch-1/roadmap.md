# Roadmap

- [x] Live site: design, public pages (home, about, products, product details, services, contact)
- [x] Accounts: sign in, register, forgot/reset password, profile, Google sign-in
- [x] Cart, checkout and orders
- [x] Admin area: overview, products, orders, customers, messages
- [x] Java Spring Boot + MySQL source (in `spring-backend/`, not run here) with setup instructions
- [x] Use the answers: name S7 Dairy, prices in ₹, admin email Jpnarayana2905@gmail.com
- [x] Chat assistant: Spring AI + Ollama endpoint in `spring-backend/`, chat window on the site (answers only when that server is running and reachable)
- [x] Docker for the Java backend: MySQL, Ollama and the API in `spring-backend/docker-compose.yml` (not run here)
- [x] Photo performance: photos load only when scrolled to; admin uploads are shrunk to 1200px WebP before storing
- [x] Java backend stores and reads product photos in AWS S3 (local folder kept as a commented alternative); live site stays on Lovable storage
- [ ] Online payment with Razorpay at checkout: orders and checkout are prepared; waits on the user connecting their Razorpay account
