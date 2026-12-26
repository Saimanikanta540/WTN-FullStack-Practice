package in.estate;

import java.util.*;
import jakarta.servlet.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.*;
import tools.jackson.databind.json.JsonMapper;

@RestControllerAdvice
class Errors {
    static Map<String,Object> body(int status,String path,List<?> fields) {
        String code = switch(status) {
            case 400 -> "INVALID_INPUT";
            case 401 -> "UNAUTHORIZED";
            case 403 -> "FORBIDDEN";
            case 404 -> "NOT_FOUND";
            case 412 -> "STALE_VERSION";
            case 428 -> "VERSION_REQUIRED";
            case 413 -> "TOO_LARGE";
            case 415 -> "UNSUPPORTED_MEDIA";
            case 409 -> "CONFLICT";
            case 503 -> "DEPENDENCY_UNAVAILABLE";
            default -> "INTERNAL_ERROR";
        };
        return Map.of("status",status,"code",code,"message",code.replace('_',' '),
            "path",path,"traceId",UUID.randomUUID().toString(),"fieldErrors",fields);
    }

    static void write(HttpServletRequest q,HttpServletResponse r,int status) throws java.io.IOException {
        r.setStatus(status);
        r.setContentType("application/json");
        r.getWriter().write(JsonMapper.builder().build().writeValueAsString(body(status,q.getRequestURI(),List.of())));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<?> handle(Exception ex,HttpServletRequest q) {
        int status = switch(ex) {
            case ResponseStatusException e -> e.getStatusCode().value();
            case DataIntegrityViolationException e -> 409;
            case OptimisticLockingFailureException e -> 409;
            case org.springframework.web.servlet.resource.NoResourceFoundException e -> 404;
            case org.springframework.web.ErrorResponse e -> e.getStatusCode().value();
            case org.springframework.http.converter.HttpMessageNotReadableException e -> 400;
            case org.springframework.beans.TypeMismatchException e -> 400;
            default -> 500;
        };
        var fields = ex instanceof MethodArgumentNotValidException v ?
            v.getFieldErrors().stream().map(e->Map.of("field",e.getField(),"message","Invalid value")).toList() : List.of();
        return ResponseEntity.status(status).body(body(status,q.getRequestURI(),fields));
    }
}
