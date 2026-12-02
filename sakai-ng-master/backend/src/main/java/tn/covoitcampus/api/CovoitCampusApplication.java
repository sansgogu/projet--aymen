package tn.covoitcampus.api;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
@SpringBootApplication
@EnableScheduling
public class CovoitCampusApplication {
 public static void main(String[] args) { SpringApplication.run(CovoitCampusApplication.class, args); }
}
