package tn.covoitcampus.api.exception;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestControllerAdvice
public class ApiExceptionHandler {
 @ExceptionHandler(ResponseStatusException.class) public ProblemDetail handleStatus(ResponseStatusException ex){ProblemDetail p=ProblemDetail.forStatusAndDetail(ex.getStatusCode(),ex.getReason());p.setTitle("Erreur de requête");return p;}
 @ExceptionHandler(MethodArgumentNotValidException.class) public ProblemDetail handleValidation(MethodArgumentNotValidException ex){
  String detail=ex.getBindingResult().getFieldErrors().stream().map(e->e.getField()+" : "+e.getDefaultMessage()).distinct().reduce((a,b)->a+"; "+b).orElse("Les données envoyées sont invalides");
  ProblemDetail p=ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,detail);p.setTitle("Validation échouée");return p;
 }
}