package tn.covoitcampus.api.repository;
import tn.covoitcampus.api.model.Booking;
import tn.covoitcampus.api.model.BookingStatus;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
public interface BookingRepository extends JpaRepository<Booking,Long>{
 boolean existsByRideIdAndPassengerIdAndStatusIn(Long rideId,Long passengerId,List<BookingStatus> statuses);
 List<Booking> findByPassengerIdOrderByCreatedAtDesc(Long passengerId);
 List<Booking> findByRideDriverIdOrderByCreatedAtDesc(Long driverId);
 List<Booking> findByRideIdAndStatusIn(Long rideId,List<BookingStatus> statuses);
 List<Booking> findByPassengerIdAndStatusOrderByCreatedAtDesc(Long passengerId,BookingStatus status);
 List<Booking> findByRideDriverIdAndStatusOrderByCreatedAtDesc(Long driverId,BookingStatus status);
 long countByRideDriverIdAndStatus(Long driverId,BookingStatus status);
 long countByStatus(BookingStatus status);
 @Query("select coalesce(sum(b.seats),0) from Booking b where b.ride.id=:rideId and b.status=:status")
 long sumSeatsByRideAndStatus(@Param("rideId") Long rideId,@Param("status") BookingStatus status);
 java.util.Optional<Booking> findFirstByRideIdAndPassengerIdAndStatus(Long rideId,Long passengerId,BookingStatus status);
 @Query("select coalesce(sum(b.seats),0) from Booking b where b.ride.driver.id=:driverId and b.status=:status")
 long sumSeatsByDriverAndStatus(@Param("driverId") Long driverId,@Param("status") BookingStatus status);
 @Query("select b from Booking b join b.ride r where b.passenger.id=:userId and b.status=:status and r.status=tn.covoitcampus.api.model.RideStatus.COMPLETED order by r.departureAt desc")
 List<Booking> findCompletedForPassenger(@Param("userId") Long userId,@Param("status") BookingStatus status);
 @Query("select b from Booking b join b.ride r where r.driver.id=:userId and b.status=:status and r.status=tn.covoitcampus.api.model.RideStatus.COMPLETED order by r.departureAt desc")
 List<Booking> findCompletedForDriver(@Param("userId") Long userId,@Param("status") BookingStatus status);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select b from Booking b where b.id=:id") Optional<Booking> findByIdForUpdate(@Param("id") Long id);
}
