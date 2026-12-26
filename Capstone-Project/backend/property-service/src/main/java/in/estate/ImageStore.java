package in.estate;

import java.time.Instant;
import java.util.*;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.oauth2.jwt.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;

import java.math.BigDecimal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import static org.springframework.http.HttpStatus.*;

import java.io.*;
import java.nio.file.*;
import javax.imageio.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.support.*;

@org.springframework.stereotype.Service
class ImageStore {
    private final Photos photos;
    private final Path root;

    ImageStore(Photos photos,@Value("${ESTATE_UPLOAD_DIR}") String directory) throws IOException {
        this.photos=photos;
        Path dir=Path.of(directory).toAbsolutePath().normalize();
        if(!dir.toString().contains(File.separator+"runtime"+File.separator))
            throw new IllegalArgumentException("Use a runtime subdirectory");
        root=Files.createDirectories(dir).toRealPath();
        if(!root.equals(dir)) throw new IOException("Unsafe storage root");
    }

    private Path path(String key) {
        if(!key.matches("[a-f0-9-]{36}") || Files.isSymbolicLink(root.resolve(key)))
            throw new ResponseStatusException(NOT_FOUND);
        return root.resolve(key);
    }

    static byte[] validate(MultipartFile file) {
        if(file.getSize()>5242880) throw new ResponseStatusException(PAYLOAD_TOO_LARGE);
        String name=file.getOriginalFilename();
        if(name==null || !name.matches("(?i)[^/\\\\:]+[.](png|jpe?g|webp)") || name.contains(".."))
            throw new ResponseStatusException(UNSUPPORTED_MEDIA_TYPE);
        try {
            byte[] data=file.getBytes();
            try(var stream=new javax.imageio.stream.MemoryCacheImageInputStream(new ByteArrayInputStream(data))) {
                var readers=ImageIO.getImageReaders(stream);
                if(!readers.hasNext()) throw new IOException();
                ImageReader reader=readers.next();
                try {
                    String format=reader.getFormatName().toLowerCase(Locale.ROOT);
                    String extension=name.substring(name.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);
                    if(!Set.of("jpeg","png","webp").contains(format) ||
                        !format.equals(extension.equals("jpg")?"jpeg":extension) ||
                        !("image/"+format).equalsIgnoreCase(file.getContentType())) throw new IOException();
                    if(format.equals("webp") && java.nio.ByteBuffer.wrap(data).order(java.nio.ByteOrder.LITTLE_ENDIAN)
                        .getInt(4)!=data.length-8) throw new IOException();
                    if(format.equals("jpeg") && (data[data.length-2]!=-1 || data[data.length-1]!=(byte)217)) throw new IOException();
                    if(format.equals("png") && java.nio.ByteBuffer.wrap(data).getInt(data.length-8)!=0x49454e44) throw new IOException();
                    reader.setInput(stream);
                    if((long)reader.getWidth(0)*reader.getHeight(0)>16000000) throw new IOException();
                    reader.addIIOReadWarningListener((source,message)->{throw new IllegalArgumentException();});
                    reader.read(0).flush();
                    return data;
                } finally {reader.dispose();}
            }
        } catch(IOException|RuntimeException e) {throw new ResponseStatusException(UNSUPPORTED_MEDIA_TYPE);}
    }

    private void cleanup(Path file,int when) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization(){
            public void afterCompletion(int status) {
                if(status==when) try {Files.deleteIfExists(file);}
                catch(IOException e){System.getLogger("estate.images").log(System.Logger.Level.WARNING,"Image cleanup required");}
            }
        });
    }

    List<ImageView> upload(Property p,MultipartFile[] files) {
        p.resubmit();
        var existing=photos.findByPropertyIdOrderByPosition(p.id);
        if(files.length==0) throw new ResponseStatusException(BAD_REQUEST);
        if(existing.size()+files.length>5) throw new ResponseStatusException(CONFLICT);
        var batch=Arrays.stream(files).map(ImageStore::validate).toList();
        var used=new HashSet<Byte>();
        existing.forEach(photo->used.add(photo.position));
        var result=new ArrayList<ImageView>();
        for(int i=0;i<files.length;i++){
            var photo=new Photo();
            photo.storageKey=UUID.randomUUID().toString();
            photo.contentType=files[i].getContentType().toLowerCase(Locale.ROOT);
            photo.propertyId=p.id;
            photo.sizeBytes=batch.get(i).length;
            photo.position=1;
            while(!used.add(photo.position)) photo.position++;
            Path file=path(photo.storageKey);
            try(var out=Files.newOutputStream(file,StandardOpenOption.CREATE_NEW)){
                cleanup(file,TransactionSynchronization.STATUS_ROLLED_BACK);
                out.write(batch.get(i));
            }catch(IOException e){throw new ResponseStatusException(INTERNAL_SERVER_ERROR);}
            result.add(photos.save(photo).view());
        }
        return result;
    }

    Photo find(long id,long imageId) {
        return photos.findByPropertyIdAndId(id,imageId).orElseThrow(()->new ResponseStatusException(NOT_FOUND));
    }

    void remove(Property p,long imageId) {
        p.resubmit();
        Photo photo=find(p.id,imageId);
        cleanup(path(photo.storageKey),TransactionSynchronization.STATUS_COMMITTED);
        photos.delete(photo);
    }

    ResponseEntity<byte[]> read(long id,long imageId) {
        Photo photo=find(id,imageId);
        try(var in=Files.newInputStream(path(photo.storageKey),LinkOption.NOFOLLOW_LINKS)){
            return ResponseEntity.ok().contentType(MediaType.parseMediaType(photo.contentType))
                .cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").body(in.readAllBytes());
        }catch(IOException e){throw new ResponseStatusException(NOT_FOUND);}
    }
}
