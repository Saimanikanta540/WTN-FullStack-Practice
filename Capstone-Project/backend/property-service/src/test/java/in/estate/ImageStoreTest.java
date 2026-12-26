package in.estate;

import java.util.*;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.mock.web.MockMultipartFile;

class ImageStoreTest {
    static MockMultipartFile sample(String ext) throws Exception {
        String name="sample."+ext;
        try(var in=ImageStoreTest.class.getResourceAsStream("/fixtures/"+name)){
            return new MockMultipartFile("files",name,"image/"+ext,in);
        }
    }

    @Test void genuineFormats() throws Exception {
        for(String ext:List.of("png","jpeg","webp")){
            var file=sample(ext);
            assertArrayEquals(file.getBytes(),ImageStore.validate(file));
        }
    }

    @Test void spoofedAndCorrupt() throws Exception {
        for(var file:List.of(new MockMultipartFile("files","bad.png","image/png",new byte[]{1,2}),
            new MockMultipartFile("files","../x.png","image/png",sample("png").getBytes()),
            new MockMultipartFile("files","x.png","image/png",sample("webp").getBytes()))) {
            assertEquals(415,assertThrows(ResponseStatusException.class,()->ImageStore.validate(file)).getStatusCode().value());
        }
    }

    @Test void oversized() {
        var file=new MockMultipartFile("files","large.png","image/png",new byte[5242881]);
        assertEquals(413,assertThrows(ResponseStatusException.class,()->ImageStore.validate(file)).getStatusCode().value());
    }
}
